import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@14.21.0';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders, handleCors } from '../_shared/cors.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
});

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {
  
  // Handle CORS preflight
  const corsResponse = handleCors(req);
  if (corsResponse) {
    return corsResponse;
  }

  try {
    const { priceId, userId, email, locale } = await req.json();

    if (!priceId || !userId || !email) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { headers: corsHeaders, status: 400 }
      );
    }

    const origin = new URL(
      req.headers.get('origin') || req.headers.get('referer') || ''
    ).origin;
    if (!origin) {
      return new Response(JSON.stringify({ error: 'Missing origin' }), {
        headers: corsHeaders,
        status: 400,
      });
    }

    const successUrl = `${origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${origin}/`;

    try {
      // Get or create customer
      const { data: existingSubscription } = await supabase
        .from('subscriptions')
        .select('stripe_customer_id')
        .eq('user_id', userId)
        .maybeSingle();

      let customerId = existingSubscription?.stripe_customer_id;

      // For debugging: always create a new customer to see if that helps
      // Comment out the reuse logic temporarily
      // if (!customerId) {
        const customer = await stripe.customers.create({
          email,
          metadata: { user_id: userId },
        });
        customerId = customer.id;
      // }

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

      // Create checkout session
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: successUrl,
        cancel_url: cancelUrl,
        subscription_data: {
          metadata: { user_id: userId },
        },
        allow_promotion_codes: true,
        billing_address_collection: 'required',
        shipping_address_collection: {
          allowed_countries: ['ES', 'US', 'CA', 'GB', 'FR', 'DE', 'IT'],
        },
        tax_id_collection: { 
          enabled: true,
        },
        invoice_creation: { enabled: true },
        automatic_tax: { enabled: true },
        customer_creation: 'always',
        locale: stripeLocale,
        phone_number_collection: {
          enabled: true,
        },
        client_reference_id: userId,
      });

      return new Response(JSON.stringify({ session_url: session.url }), {
        headers: corsHeaders,
        status: 200,
      });
    } catch (stripeError) {
      console.error('Stripe error:', stripeError);
      return new Response(JSON.stringify({ error: stripeError.message }), {
        headers: corsHeaders,
        status: 400,
      });
    }
  } catch (error) {
    console.error('Server error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      headers: corsHeaders,
      status: 500,
    });
  }
});
