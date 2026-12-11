import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@13.10.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7';
import { corsHeaders, handleCors, addCorsHeaders } from '../_shared/cors.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
});

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {

  // Handle CORS preflight requests
  const corsResponse = handleCors(req);
  if (corsResponse) {
    return corsResponse;
  }

  try {
    // Parse request body
    let body;
    try {
      body = await req.json();
    } catch (e) {
      console.error('Error parsing request body:', e);
      return new Response(
        JSON.stringify({
          error: 'Invalid request body',
          details: 'Could not parse JSON',
        }),
        {
          headers: corsHeaders,
          status: 400,
        }
      );
    }

    const { userId, customerId, locale } = body;

    // Validate parameters
    if (!userId || !customerId) {
      console.error('Missing required parameters - userId:', !!userId, 'customerId:', !!customerId);
      return new Response(
        JSON.stringify({
          error: 'Missing required parameters',
          details: !userId ? 'Missing userId' : 'Missing customerId',
        }),
        {
          headers: corsHeaders,
          status: 400,
        }
      );
    }

    // Verify subscription exists with the provided customer ID
    let { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .eq('stripe_customer_id', customerId)
      .single();

    if (subError || !subscription) {
      // Fallback: try to find any active subscription for the user
      const { data: fallbackSub, error: fallbackError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .single();
      
      if (fallbackError || !fallbackSub) {
        console.error('No active subscription found for user');
        return new Response(JSON.stringify({ 
          error: 'Subscription not found',
          details: 'No active subscription found for this user'
        }), {
          headers: corsHeaders,
          status: 400,
        });
      }
      
      // Use the found subscription if customer ID doesn't match
      subscription = fallbackSub;
    }

    // Check if this is a free plan that shouldn't have portal access
    if (subscription.stripe_customer_id?.startsWith('cus_free_')) {
      console.error('Free plan detected - no Stripe portal access');
      return new Response(JSON.stringify({ 
        error: 'Free plan subscription',
        details: 'Free plans cannot be managed through Stripe'
      }), {
        headers: corsHeaders,
        status: 400,
      });
    }

    // Get return URL from request headers
    const origin = new URL(
      req.headers.get('origin') || req.headers.get('referer') || ''
    ).origin;
    
    if (!origin) {
      console.error('Missing origin header');
      return new Response(JSON.stringify({ 
        error: 'Missing origin header',
        details: 'Unable to determine return URL'
      }), {
        headers: corsHeaders,
        status: 400,
      });
    }

    const returnUrl = `${origin}/dashboard?subscription=true`;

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

    // Create portal session
    try {
      const sessionParams = {
        customer: subscription.stripe_customer_id,
        return_url: returnUrl,
        locale: stripeLocale,
      };
      
      const session = await stripe.billingPortal.sessions.create(sessionParams);

      return new Response(JSON.stringify({ url: session.url }), {
        headers: corsHeaders,
        status: 200,
      });
    } catch (stripeError) {
      console.error('Stripe API error details:', {
        message: stripeError.message,
        type: stripeError.type,
        code: stripeError.code,
      });

      return new Response(
        JSON.stringify({
          error: 'Stripe error',
          details: stripeError.message,
        }),
        {
          headers: corsHeaders,
          status: 400,
        }
      );
    }
  } catch (error) {
    console.error('Server error:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error.message || 'Unknown error',
      }),
      {
        headers: corsHeaders,
        status: 500,
      }
    );
  }
});
