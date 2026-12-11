import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@14.21.0';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
});

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const supabase = createClient(supabaseUrl, supabaseKey);

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  try {
    const { subscriptionId } = await req.json();
    
    if (!subscriptionId) {
      return new Response(
        JSON.stringify({ error: 'Missing subscriptionId' }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('🔍 Checking subscription status in Stripe');

    // Get subscription from Stripe
    const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);
    
    console.log('📊 Stripe subscription status:', stripeSubscription.status);
    console.log('👤 Processing subscription metadata');

    // Get current subscription from database
    const { data: dbSubscription, error: dbError } = await supabase
      .from('subscriptions')
      .select('status, user_id')
      .eq('stripe_subscription_id', subscriptionId)
      .single();

    if (dbError) {
      console.error('❌ Error fetching subscription from database:', dbError);
      return new Response(
        JSON.stringify({ error: 'Subscription not found in database' }),
        { 
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('💾 Database subscription status:', dbSubscription.status);

    // Update database if Stripe status is different and it's an upgrade
    if (stripeSubscription.status !== dbSubscription.status) {
      // Allow updates for status improvements AND payment failure downgrades
      const shouldUpdate = (
        (dbSubscription.status === 'incomplete' && stripeSubscription.status === 'active') ||
        (dbSubscription.status === 'past_due' && stripeSubscription.status === 'active') ||
        (dbSubscription.status === 'unpaid' && stripeSubscription.status === 'active') ||
        (dbSubscription.status === 'active' && stripeSubscription.status === 'past_due') ||
        (dbSubscription.status === 'active' && stripeSubscription.status === 'unpaid') ||
        (dbSubscription.status === 'past_due' && stripeSubscription.status === 'unpaid')
      );

      if (shouldUpdate) {
        console.log('🔄 Updating subscription status from', dbSubscription.status, 'to', stripeSubscription.status);
        
        const { error: updateError } = await supabase
          .from('subscriptions')
          .update({
            status: stripeSubscription.status,
            current_period_start: new Date(stripeSubscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(stripeSubscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: stripeSubscription.cancel_at_period_end
          })
          .eq('stripe_subscription_id', subscriptionId);

        if (updateError) {
          console.error('❌ Error updating subscription:', updateError);
          return new Response(
            JSON.stringify({ error: 'Failed to update subscription' }),
            { 
              status: 500,
              headers: { 'Content-Type': 'application/json' }
            }
          );
        }
        
        return new Response(
          JSON.stringify({ 
            success: true, 
            updated: true,
            oldStatus: dbSubscription.status,
            newStatus: stripeSubscription.status
          }),
          { 
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          }
        );
      } else {
        console.log('⚠️ Not updating subscription - would be a downgrade or lateral move');
      }
    } else {
      console.log('✅ Subscription status already up to date');
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        updated: false,
        status: stripeSubscription.status
      }),
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('❌ Error in refresh-subscription-status:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}); 