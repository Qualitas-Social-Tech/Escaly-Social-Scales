import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@14.21.0';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders } from '../_shared/cors.ts';

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Log the request method and headers for debugging
    console.log('Request method:', req.method);
    console.log('Content-Type:', req.headers.get('Content-Type'));
    console.log(
      'Authorization:',
      req.headers.get('Authorization') ? 'Present' : 'Missing'
    );

    // Check if the request has a body
    const clonedReq = req.clone();
    const bodyText = await clonedReq.text();

    if (!bodyText || bodyText.trim() === '') {
      throw new Error('Request body is empty');
    }

    // Parse the JSON manually to provide better error messages
    let requestData;
    try {
      requestData = JSON.parse(bodyText);
    } catch (e) {
      throw new Error(`Invalid JSON in request body: ${e.message}`);
    }

    const plan = requestData.plan;
    if (!plan) {
      throw new Error('No plan specified in request');
    }

    const locale = requestData.locale;

    console.log(`Received plan: ${plan}`);
    console.log(`Received locale: ${locale}`);

    // When using supabase.functions.invoke(), the auth token is automatically included
    // and can be accessed through the request's authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing Authorization header');
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.replace('Bearer ', '')
      : authHeader;

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const { data, error } = await supabaseClient.auth.getUser(token);

    if (error || !data.user) {
      throw new Error(
        `Authentication error: ${error?.message || 'User not found'}`
      );
    }

    const user = data.user;
    const email = user.email;

    if (!email) {
      throw new Error('No email found');
    }

    // Determine the correct Stripe price ID
    let priceId: string;
    
    // If the plan is a UUID (from database), look up the corresponding Stripe price ID
    if (plan.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
      console.log('Plan is a UUID, looking up Stripe price ID from database');
      const { data: planData, error: planError } = await supabaseClient
        .from('plans')
        .select('stripe_price_id')
        .eq('id', plan)
        .single();

      if (planError || !planData) {
        throw new Error(`Plan not found in database: ${planError?.message || 'Unknown error'}`);
      }

      priceId = planData.stripe_price_id;
      console.log(`Mapped UUID ${plan} to Stripe price ID: ${priceId}`);
    } else {
      // Plan is already a Stripe price ID
      priceId = plan;
      console.log(`Using provided Stripe price ID: ${priceId}`);
    }

    if (!priceId) {
      throw new Error(`Invalid plan selected: ${plan}`);
    }

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2023-10-16',
    });

    console.log(`Creating subscription for user, plan: ${plan}, priceId: ${priceId}`);

    const customers = await stripe.customers.list({
      email: email,
      limit: 1,
    });

    let customer_id = undefined;
    if (customers.data.length > 0) {
      customer_id = customers.data[0].id;
      const subscriptions = await stripe.subscriptions.list({
        customer: customers.data[0].id,
        status: 'active',
        price: priceId,
        limit: 1,
      });

      if (subscriptions.data.length > 0) {
        throw new Error('You already have an active subscription for this plan');
      }
    }

    // Fetch the user's current plan from Supabase
    const { data: currentSub, error: currentSubError } = await supabaseClient
      .from('subscriptions')
      .select('plan_id')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    if (currentSubError && currentSubError.code !== 'PGRST116') {
      throw new Error('Error fetching current subscription: ' + currentSubError.message);
    }

    // Fetch all plans and assign levels
    const { data: allPlans, error: plansError } = await supabaseClient
      .from('plans')
      .select('id, name');
    if (plansError) {
      throw new Error('Error fetching plans: ' + plansError.message);
    }
    const planLevels: Record<string, number> = {};
    allPlans.forEach((p: any) => {
      if (p.name.toLowerCase().includes('free')) planLevels[p.id] = 0;
      else if (p.name.toLowerCase().includes('basic') || p.name.toLowerCase().includes('bàsic')) planLevels[p.id] = 1;
      else if (p.name.toLowerCase().includes('professional')) planLevels[p.id] = 2;
      else if (p.name.toLowerCase().includes('enterprise')) planLevels[p.id] = 3;
    });

    // Fetch the target plan by priceId
    const { data: targetPlan, error: targetPlanError } = await supabaseClient
      .from('plans')
      .select('id, name')
      .eq('stripe_price_id', priceId)
      .single();
    if (targetPlanError) {
      throw new Error('Error fetching target plan: ' + targetPlanError.message);
    }

    // If user has a current plan, enforce upgrade-only and cancel previous Stripe subscription
    if (currentSub && currentSub.plan_id) {
      const currentLevel = planLevels[currentSub.plan_id];
      const targetLevel = planLevels[targetPlan.id];
      if (targetLevel <= currentLevel) {
        throw new Error('Downgrades are not allowed. You can only upgrade your plan.');
      }
      // Cancel previous Stripe subscription if it exists and is not a free/fake subscription
      const { data: currentSubDetails, error: currentSubDetailsError } = await supabaseClient
        .from('subscriptions')
        .select('stripe_subscription_id')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single();
      if (!currentSubDetailsError && currentSubDetails && currentSubDetails.stripe_subscription_id && currentSubDetails.stripe_subscription_id.startsWith('sub_')) {
        try {
          await stripe.subscriptions.del(currentSubDetails.stripe_subscription_id);
          console.log('Canceled previous Stripe subscription successfully');
        } catch (cancelError) {
          console.error('Error canceling previous Stripe subscription:', cancelError);
        }
      }
    }

    console.log('Creating session payment...');
    try {
      console.log(`Creating checkout session with price ID: ${priceId}`);
      
      // Map app locales to Stripe supported locales
      let stripeLocale = 'auto'; // Default to auto-detect
      if (locale) {
        const localeMap: Record<string, string> = {
          'ca': 'es', // Catalan -> Spanish
          'es': 'es', // Spanish -> Spanish
          'en': 'en', // English -> English
        };
        stripeLocale = localeMap[locale] || 'auto';
      }
      
      // Prepare base session config
      const sessionConfig: any = {
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        allow_promotion_codes: true, // Enable coupon input in checkout
        billing_address_collection: 'required',
        tax_id_collection: { 
          enabled: true,
        },
        automatic_tax: { enabled: true },
        locale: stripeLocale,
        success_url: `${req.headers.get('origin')}/dashboard?success=true`,
        cancel_url: `${req.headers.get('origin')}/?canceled=true`,
        // Add metadata to track subscription details
        subscription_data: {
          metadata: {
            user_id: user.id,
            email: email,
          },
        },
      };

      // Add customer info conditionally to avoid Stripe API error
      if (customer_id) {
        sessionConfig.customer = customer_id;
        sessionConfig.customer_update = {
          name: 'auto',
          address: 'auto',
        };
      } else {
        sessionConfig.customer_email = email;
        // Remove customer_creation as it's not compatible with subscription mode
      }

      const session = await stripe.checkout.sessions.create(sessionConfig);
      console.log('Checkout session created successfully');
      
      return new Response(JSON.stringify({ url: session.url }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    } catch (stripeError) {
      console.error('Stripe error details:', stripeError);
      throw stripeError;
    }
  } catch (error) {
    console.error('Error detallat:', error);

    // Extract the specific Stripe error if available
    let errorMessage = error.message;

    // Check if it's a Stripe error
    if (error.type && error.type.startsWith('Stripe')) {
      errorMessage = `Stripe error: ${error.message}`;
      console.error('Stripe error details:', {
        type: error.type,
        code: error.code,
        param: error.param,
        detail: error.detail,
      });
    }

    // Always return 200 with error in the response body
    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
        details: error.type ? `${error.type}: ${error.message}` : String(error),
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200, // Always return 200
      }
    );
  }
});
