import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@14.21.0';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
});

const endpointSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') || '';

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const supabase = createClient(supabaseUrl, supabaseKey);

// Helper function to handle organization creation for Professional/Enterprise plans
async function handleOrganizationUpgrade(userId: string, planName: string, userEmail: string) {
  console.log('🏢 Handling organization upgrade for plan:', planName);
  
  // Only create organization for Professional and Enterprise plans
  if (!planName.toLowerCase().includes('professional') && !planName.toLowerCase().includes('enterprise')) {
    console.log('⚠️ Plan does not require organization creation:', planName);
    return;
  }

  // Check if user already has an organization
  const { data: existingProfile } = await supabase
    .from('user_profiles')
    .select('organization_id')
    .eq('user_id', userId)
    .single();

  if (existingProfile?.organization_id) {
    console.log('✅ User already has an organization, skipping creation');
    return;
  }

  console.log('🏗️ Creating new organization for user');

  // Get user details for organization name
  const { data: user } = await supabase.auth.admin.getUserById(userId);
  const userName = user?.user?.user_metadata?.full_name || user?.user?.email?.split('@')[0] || 'Usuario';
  
  // Create organization
  const { data: organization, error: orgError } = await supabase
    .from('organizations')
    .insert([{
      name: `Organización de ${userName}`,
      email: userEmail
    }])
    .select('*')
    .single();

  if (orgError) {
    console.log('❌ Error creating organization:', orgError.message);
    throw orgError;
  }

  console.log('✅ Organization created:', organization.id);

  // Create or update user_profiles with organization_id
  const { error: profileError } = await supabase
    .from('user_profiles')
    .upsert({
      user_id: userId,
      email: userEmail,
      organization_id: organization.id
    }, {
      onConflict: 'user_id'
    });

  if (profileError) {
    console.log('❌ Error updating user profile:', profileError.message);
    throw profileError;
  }

  console.log('✅ User profile updated with organization');

  // Add user as organization admin
  const { error: memberError } = await supabase
    .from('organization_members')
    .insert([{
      organization_id: organization.id,
      user_id: userId,
      role: 'ADMIN',
      status: 'ACTIVE',
      joined_at: new Date().toISOString()
    }]);

  if (memberError) {
    console.log('❌ Error adding user to organization:', memberError.message);
    throw memberError;
  }

  console.log('✅ User added as organization admin');

  // Update existing beneficiaries to belong to the organization
  const { error: beneficiariesError } = await supabase
    .from('beneficiaries')
    .update({ organization_id: organization.id })
    .eq('user_id', userId);

  if (beneficiariesError) {
    console.log('❌ Error updating beneficiaries:', beneficiariesError.message);
    // Don't throw here, just log - this is not critical
  } else {
    console.log('✅ Beneficiaries updated to belong to organization');
  }

  // Update existing assessments to belong to the organization
  const { error: assessmentsError } = await supabase
    .from('assessments')
    .update({ organization_id: organization.id })
    .eq('user_id', userId);

  if (assessmentsError) {
    console.log('❌ Error updating assessments:', assessmentsError.message);
    // Don't throw here, just log - this is not critical
  } else {
    console.log('✅ Assessments updated to belong to organization');
  }

  console.log('🎉 Organization upgrade completed successfully');
}

// Helper function to handle payment failures
async function handlePaymentFailed(invoice: Stripe.Invoice) {
  console.log('💳❌ Handling payment failure');
  
  const subscriptionId = invoice.subscription as string;
  if (!subscriptionId) {
    console.log('❌ No subscription ID in invoice');
    return;
  }

  // Update subscription status to past_due
  const { error: updateError } = await supabase
    .from('subscriptions')
    .update({ 
      status: 'past_due',
      updated_at: new Date().toISOString()
    })
    .eq('stripe_subscription_id', subscriptionId);

  if (updateError) {
    console.log('❌ Error updating subscription to past_due:', updateError.message);
    throw updateError;
  }
  
  console.log('✅ Successfully updated subscription to past_due status');
}

// Helper function to handle payment action required
async function handlePaymentActionRequired(invoice: Stripe.Invoice) {
  console.log('💳⚠️ Handling payment action required');
  
  const subscriptionId = invoice.subscription as string;
  if (!subscriptionId) {
    console.log('❌ No subscription ID in invoice');
    return;
  }

  // Update subscription status to past_due (requires user action)
  const { error: updateError } = await supabase
    .from('subscriptions')
    .update({ 
      status: 'past_due',
      updated_at: new Date().toISOString()
    })
    .eq('stripe_subscription_id', subscriptionId);

  if (updateError) {
    console.log('❌ Error updating subscription for payment action required:', updateError.message);
    throw updateError;
  }
  
  console.log('✅ Successfully updated subscription for payment action required');
}

// Helper function to handle payment intent failures
async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  console.log('💳❌ Handling payment intent failure');
  
  // Get invoice from payment intent
  if (!paymentIntent.invoice) {
    console.log('⚠️ No invoice associated with payment intent');
    return;
  }

  // Fetch the full invoice to get subscription ID
  const invoice = await stripe.invoices.retrieve(paymentIntent.invoice as string);
  await handlePaymentFailed(invoice);
}

serve(async (req) => {
  console.log('🔔 Webhook received');
  
  // Only accept POST requests for webhooks
  if (req.method !== 'POST') {
    console.log('❌ Method not allowed:', req.method);
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405 }
    );
  }

  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    console.log('❌ Missing stripe-signature header');
    return new Response(
      JSON.stringify({ error: 'No signature' }),
      { status: 400 }
    );
  }

  try {
    const body = await req.text();
    console.log('📦 Received webhook payload length:', body.length);
    console.log('🔑 Webhook secret configured:', !!endpointSecret);
    
    // Verify the webhook signature using the async version
    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, endpointSecret);
      console.log('✅ Signature verification successful');
    } catch (err) {
      console.log('❌ Webhook signature verification failed:', err.message);
      return new Response(
        JSON.stringify({ error: `Webhook signature verification failed: ${err.message}` }),
        { status: 400 }
      );
    }

    console.log('📝 Processing webhook event type:', event.type);

    // Check for required metadata in subscription events
    if (event.type.startsWith('customer.subscription') && 
        (!event.data.object.metadata || !event.data.object.metadata.user_id)) {
      console.log('❌ Missing user_id in subscription metadata');
      return new Response(
        JSON.stringify({ error: 'Missing user_id in subscription metadata' }),
        { status: 400 }
      );
    }
    
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const userId = subscription.metadata.user_id;
        
        console.log('👤 Processing subscription for user');
        console.log('📊 Subscription status:', subscription.status);

        // Get plan from price ID
        console.log('🔍 Looking up plan for price ID');
        const { data: plan, error: planError } = await supabase
          .from('plans')
          .select('id, name')
          .eq('stripe_price_id', subscription.items.data[0].price.id)
          .single();

        if (planError) {
          console.log('❌ Error fetching plan:', planError.message);
          throw new Error(`Plan not found: ${planError.message}`);
        }
        
        if (!plan) {
          console.log('❌ No plan found for the given price ID');
          throw new Error('Plan not found for the given price ID');
        }

        console.log('✅ Found plan successfully');

        // Always check for existing subscription regardless of incoming status
        const { data: existingSubscription } = await supabase
          .from('subscriptions')
          .select('status')
          .eq('stripe_subscription_id', subscription.id)
          .single();
        
        console.log('🔍 Existing subscription:', existingSubscription ? existingSubscription.status : 'none');

        // Don't downgrade from active to incomplete
        let statusToUse = subscription.status;
        if (subscription.status === 'incomplete' && 
            existingSubscription && 
            existingSubscription.status === 'active') {
          statusToUse = 'active';
          console.log('⚠️ Preventing downgrade from active to incomplete');
        }
        
        console.log('✏️ Using status:', statusToUse);

        // Update subscription in database
        console.log('💾 Upserting subscription to database');
        const { error: upsertError } = await supabase
          .from('subscriptions')
          .upsert(
            {
              user_id: userId,
              plan_id: plan.id,
              stripe_subscription_id: subscription.id,
              stripe_customer_id: subscription.customer as string,
              status: statusToUse,
              current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
              current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
              cancel_at_period_end: subscription.cancel_at_period_end
            },
            { 
              onConflict: 'user_id',
              ignoreDuplicates: false
            }
          );

        if (upsertError) {
          console.log('❌ Error upserting subscription:', upsertError.message);
          throw upsertError;
        }
        
        console.log('✅ Successfully processed subscription');

        // Handle organization creation for Professional/Enterprise plans
        if (statusToUse === 'active' || statusToUse === 'trialing') {
          try {
            // Get user email from Stripe customer or metadata
            let userEmail = subscription.metadata?.email;
            if (!userEmail && subscription.customer) {
              const customer = await stripe.customers.retrieve(subscription.customer as string);
              if (customer && !customer.deleted) {
                userEmail = customer.email;
              }
            }
            
            if (userEmail) {
              await handleOrganizationUpgrade(userId, plan.name, userEmail);
            } else {
              console.log('⚠️ Could not determine user email for organization creation');
            }
          } catch (orgError) {
            console.log('❌ Error in organization upgrade:', orgError.message);
            // Don't throw here - subscription was successful, organization creation is secondary
          }
        }

        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        console.log('🗑️ Deleting subscription');
        
        // Delete subscription from database
        const { error: deleteError } = await supabase
          .from('subscriptions')
          .delete()
          .eq('stripe_subscription_id', subscription.id);

        if (deleteError) {
          console.log('❌ Error deleting subscription:', deleteError.message);
          throw deleteError;
        }
        
        console.log('✅ Successfully deleted subscription');
        break;
      }
      case 'invoice.payment_failed': {
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;
      }
      case 'invoice.payment_action_required': {
        await handlePaymentActionRequired(event.data.object as Stripe.Invoice);
        break;
      }
      case 'payment_intent.payment_failed': {
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      }
      default:
        console.log('⚠️ Unhandled event type:', event.type);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200 }
    );
  } catch (error) {
    console.log('❌ Webhook error:', error.message);
    console.log('Stack trace:', error.stack);
    
    // Include more detailed error information
    return new Response(
      JSON.stringify({ 
        error: error.message, 
        stack: error.stack,
        name: error.name,
        code: error.code
      }),
      { status: 400 }
    );
  }
});