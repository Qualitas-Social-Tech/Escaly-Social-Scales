import React from 'react';
import { supabase } from './supabase';

// Add auth header to all Supabase requests
// THIS LINE BREAKS STRIPE:
//supabase.functions.setAuth(supabase.auth.getSession()?.access_token || '');

export interface Plan {
  id: string;
  name: string;
  description: string | null;
  price: number;
  interval: 'month' | 'year';
  status?: 'available' | 'coming_soon';
  stripe_price_id: string;
  stripe_product_id: string;
  features: {
    max_beneficiaries: number;
    max_scales: number;
    export_pdf: boolean;
    export_excel: boolean;
    api_access: boolean;
    tracking_graphics: boolean;
    max_professionals: number;
    audit_logs: boolean;
  };
}

export async function getPlans(): Promise<Plan[]> {

  const { data: plans, error: plansError } = await supabase
    .from('plans' as any)
    .select('*')
    .order('price');

  if (plansError) {
    console.error('❌ Error loading plans:', {
      error: plansError,
      status: (plansError as any).status,
      message: plansError.message,
      details: plansError.details,
    });
    throw plansError;
  }

  if (!plans?.length) {
    console.warn("⚠️ No plans found in the database");
    return [];
  }

  const { data: features, error: featuresError } = await supabase
    .from('subscription_features' as any)
    .select('*');

  if (featuresError) {
    console.error('❌ Error loading features:', featuresError);
    throw featuresError;
  }

  const featuresArr = Array.isArray(features) ? features : [];
  const processedPlans = (plans as any[]).map((plan: any) => ({
    id: plan.id,
    name: plan.name,
    description: plan.description,
    price: plan.price,
    status: plan.status,
    interval: plan.interval,
    stripe_price_id: plan.stripe_price_id,
    stripe_product_id: plan.stripe_product_id,
    features: featuresArr
      .filter((f: any) => f.plan_id === plan.id)
      .reduce(
        (acc: any, feature: any) => {
          // Handle both column names for backward compatibility
          const featureLimit = feature.feature_limit ?? feature.limitmax ?? 0;
          
          if (feature.feature?.startsWith('max_')) {
            acc[feature.feature] = featureLimit;
          } else {
            acc[feature.feature] = featureLimit > 0;
          }
          return acc;
        },
        {
          max_beneficiaries: 0,
          max_scales: 0,
          export_pdf: false,
          export_excel: false,
          api_access: false,
          tracking_graphics: false,
          max_professionals: 0,
          audit_logs: false,
        }
      ),
  }));

  return processedPlans;
}

export async function getCurrentSubscription() {
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    console.error('❌ Error getting current user:', authError);
    return null;
  }
  
  // Helper function to get subscription with features
  const getSubscriptionWithFeatures = async (userId: string) => {
    // First get the subscription with plan info
    const { data: subscription, error } = await supabase
      .from('subscriptions' as any)
      .select(
        `
        *,
        plans (
          id,
          name,
          description,
          price,
          interval,
          stripe_price_id,
          stripe_product_id
        )
      `
      )
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    if (error || !subscription) {
      return { data: subscription, error };
    }

    // Then get the features for this plan separately
    const { data: features, error: featuresError } = await supabase
      .from('subscription_features' as any)
      .select('*')
      .eq('plan_id', (subscription as any).plans.id);

    if (featuresError) {
      console.error('❌ Error fetching subscription features:', featuresError);
      return { data: subscription, error: null }; // Return subscription without features rather than failing
    }

    // Format features to handle both column names (limitmax or feature_limit)
    const formattedFeatures = (features || []).map((f: any) => ({
      feature: f.feature,
      limit: f.feature_limit ?? f.limitmax ?? 0  // Handle both column names
    }));

    return {
      data: {
        ...(subscription as any),
        features: formattedFeatures
      },
      error: null
    };
  };

  // First, try to get user's individual subscription
  const { data: subscription, error } = await getSubscriptionWithFeatures(user.id);

  if (error) {
    console.error('❌ Error fetching user subscription:', error);
  }

  // If user has their own subscription, return it
  if (subscription) {
    return subscription;
  }
  
  // Check if user is part of an organization
  const { data: memberData, error: memberError } = await supabase
    .from('organization_members')
    .select('organization_id, status, role')
    .eq('user_id', user.id)
    .eq('status', 'ACTIVE')
    .limit(1)
    .maybeSingle();

  if (memberError) {
    console.error('❌ Error fetching organization membership:', memberError);
    return null;
  }

  if (!memberData) {
    return null;
  }
  
  // Get organization admin's subscription
  const { data: adminMember, error: adminError } = await supabase
    .from('organization_members')
    .select('user_id')
    .eq('organization_id', memberData.organization_id)
    .eq('role', 'ADMIN')
    .eq('status', 'ACTIVE')
    .limit(1)
    .maybeSingle();

  if (adminError) {
    console.error('❌ Error fetching admin member:', adminError);
    return null;
  }

  if (!adminMember) {
    return null;
  }
  
  // Get admin's subscription with features
  const { data: adminSubscription, error: adminSubError } = await getSubscriptionWithFeatures(adminMember.user_id);

  if (adminSubError) {
    console.error('❌ Error fetching admin subscription:', adminSubError);
    return null;
  }

  if (!adminSubscription) {
    return null;
  }
  
  // Return admin's subscription with inherited flag
  return adminSubscription ? ({...adminSubscription, inherited: true, inherited_from: 'organization'} as any) : null;
}

// Debug function to manually refresh subscription (for console testing)
export async function forceRefreshSubscription() {
  console.log('🔄 [DEBUG] Manual subscription refresh triggered');
  const result = await getCurrentSubscription();
  console.log('🔄 [DEBUG] Manual refresh result:', result);
  return result;
}

export async function createFreeSubscription(pUserId: string) {
  try {
    const { data, error } = await supabase.rpc('create_free_subscription' as any, { p_user_id: pUserId });

    if (error) {
      console.error('❌ Error creating free subscription:', error);
      throw new Error("Could not create free subscription");
    }

    return data;
  } catch (error) {
    console.error('❌ Error in the free subscription creation process:', error);
    throw error;
  }
}

export async function createBasicSubscription(userId: string) {
  try {

    const { data: plan, error: planError } = await supabase
      .from('plans' as any)
      .select('*')
      .eq('name', 'Bàsic')
      .limit(1)
      .single();

    if (planError) {
      console.error('❌ Error finding basic plan:', planError);
      throw new Error("Could not find the basic plan");
    }

    const { error: subscriptionError } = await supabase
      .from('subscriptions' as any)
      .insert({
        user_id: userId,
        plan_id: (plan as any).id,
        stripe_subscription_id: 'sub_free_' + self.crypto.randomUUID(),
        stripe_customer_id: 'cus_free_' + self.crypto.randomUUID(),
        status: 'active',
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString(),
      });

    if (subscriptionError) {
      console.error('❌ Error creating subscription:', subscriptionError);
      throw new Error("Could not create the subscription");
    }

  } catch (error) {
    console.error('❌ Error in the subscription creation process:', error);
    throw error;
  }
}

export async function createCheckoutSession(priceId: string, locale?: string) {
  // Get authenticated user
  const { error: userError } = await supabase.auth.getUser();
  if (userError) {
    console.error('❌ Error getting user:', userError);
    throw userError;
  }

  try {
    const { data } = await supabase.functions.invoke(
      'create-subscription',
      {
        body: { plan: priceId, locale: locale },
      }
    );

    // Check for error in the response data
    if (data && !data.success && data.error) {
      throw new Error(data.error);
    }

    if (!data?.url) {
      throw new Error("Could not create the payment session");
    }

    window.location.href = data.url;
  } catch (error) {
    console.error('❌ Error creating checkout session:', error);
    alert((error instanceof Error ? error.message : String(error)) || error);
    throw error;
  }
}

export async function createPortalSession(locale?: string) {
  const maxRetries = 3;
  let retryCount = 0;

  async function attemptPortalSession() {
    try {

      // Get authenticated user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) {
        console.error('❌ User authentication error:', userError);
        throw userError;
      }
      if (!user) {
        console.error('❌ No user found');
        throw new Error('User not authenticated');
      }

      // Get subscription to verify it exists - use maybeSingle to handle cases better
      const { data: subscription, error: subError } = await supabase
        .from('subscriptions' as any)
        .select('stripe_customer_id, status')
        .eq('user_id', user.id)
        .eq('status', 'active')  // Only get active subscriptions
        .maybeSingle();  // Changed from .single() to .maybeSingle()

      if (subError) {
        console.error('❌ Subscription error:', subError);
        throw new Error('Error fetching subscription: ' + subError.message);
      }

      if (!subscription) {
        console.error('❌ No active subscription found for user');
        throw new Error('No active subscription found');
      }

      // Check if the subscription allows portal access
      if (
        !subscription ||
        typeof subscription !== 'object' ||
        !('status' in subscription) ||
        !['active', 'past_due'].includes((subscription as any).status)
      ) {
        console.error('❌ Subscription not eligible for portal access:', (subscription as any)?.status);
        throw new Error('Subscription is not eligible for portal access');
      }

      // This can happen with free/basic plans or during testing
      if (
        !subscription ||
        typeof subscription !== 'object' ||
        !('stripe_customer_id' in subscription) ||
        typeof (subscription as any).stripe_customer_id !== 'string' ||
        (subscription as any).stripe_customer_id.startsWith('cus_free_')
      ) {
        console.error(
          '❌ No valid Stripe customer ID:',
          (subscription as any)?.stripe_customer_id
        );
        throw new Error('Your subscription cannot be managed through Stripe');
      }

      // Get session token for auth
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      if (!accessToken) {
        console.error('❌ No access token available');
        throw new Error('Authentication error');
      }

      // Create portal session
      const { data, error: portalError } = await supabase.functions.invoke(
        'create-portal-session',
        {
          body: {
            userId: user.id,
            customerId: (subscription as any).stripe_customer_id,
            locale: locale,
          },
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (portalError) {
        console.error('❌ Portal creation error:', portalError);
        throw portalError;
      }

      if (!data?.url) {
        console.error('❌ No portal URL returned');
        throw new Error('No portal URL returned');
      }

      // Redirect to portal
      window.location.href = data.url;
      return data;
    } catch (error) {
      console.error(
        `❌ Error creating portal session (attempt ${
          retryCount + 1
        }/${maxRetries}):`,
        (error instanceof Error ? error.message : String(error))
      );
      if (retryCount < maxRetries - 1) {
        retryCount++;
        // Wait a bit before retrying
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return attemptPortalSession();
      }
      throw new Error(
        (error instanceof Error ? error.message : String(error)) ||
          'Error creating portal session. Please try again later.'
      );
    }
  }

  return attemptPortalSession();
}

// Add this function before useSubscription
export async function forceRefreshSubscriptionFromStripe(subscriptionId: string) {
  try {
    
    const { data, error } = await supabase.functions.invoke('refresh-subscription-status', {
      body: { subscriptionId }
    });

    if (error) {
      console.error('❌ Error refreshing subscription:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('❌ Error in forceRefreshSubscriptionFromStripe:', error);
    return null;
  }
}

// Global polling state to prevent multiple instances
let globalPollingState = {
  isPolling: false,
  pollingInterval: null as number | null,
  pollingTimeout: null as number | null
};

export function useSubscription() {
  const [subscription, setSubscription] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [isPollingAfterStripe, setIsPollingAfterStripe] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;
    
    const queryParams = new URLSearchParams(window.location.search);
    const isSuccessfulPayment = queryParams.get('success') === 'true' || queryParams.has('session_id');
    const shouldRefresh = queryParams.get('refresh') === 'true';

    const fetchSubscription = async () => {
      try {
        const data = await getCurrentSubscription();
        
        if (isMounted) {
          setSubscription(data);
          
          // If we're polling and subscription becomes active, stop polling
          if (isSuccessfulPayment && data && typeof data === 'object' && 'status' in data && (data as any).status === 'active') {
            stopGlobalPolling();
            setIsPollingAfterStripe(false);
            // Delay cleanup to give Dashboard component time to detect the parameters
            setTimeout(() => {
              cleanupStripeParams();
            }, 2000); // 2 second delay
          } else if (isSuccessfulPayment && data && typeof data === 'object' && 'status' in data) {
            
            // If subscription is incomplete after Stripe return, try to refresh from Stripe
            if ((data as any).status === 'incomplete' && (data as any).stripe_subscription_id) {
              try {
                const refreshResult = await forceRefreshSubscriptionFromStripe((data as any).stripe_subscription_id);
                if (refreshResult && refreshResult.updated) {
                  // Refetch subscription after update
                  setTimeout(() => {
                    if (isMounted) {
                      fetchSubscription();
                    }
                  }, 1000);
                }
              } catch (error) {
                console.error('❌ Error refreshing subscription from Stripe:', error);
              }
            }
          }
          
          // Clean up refresh parameter after successful fetch
          if (shouldRefresh) {
            const url = new URL(window.location.href);
            url.searchParams.delete('refresh');
            window.history.replaceState({}, document.title, url.pathname + url.search);
          }
        }
      } catch (error) {
        console.error('Error fetching subscription:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const cleanupStripeParams = () => {
      const url = new URL(window.location.href);
      url.searchParams.delete('success');
      url.searchParams.delete('session_id');
      window.history.replaceState({}, document.title, url.pathname + url.search);
    };

    const stopGlobalPolling = () => {
      if (globalPollingState.pollingInterval) {
        window.clearInterval(globalPollingState.pollingInterval);
        globalPollingState.pollingInterval = null;
      }
      if (globalPollingState.pollingTimeout) {
        window.clearTimeout(globalPollingState.pollingTimeout);
        globalPollingState.pollingTimeout = null;
      }
      globalPollingState.isPolling = false;
    };

    // Initial fetch
    fetchSubscription();

    // If returning from Stripe, start polling (only if not already polling)
    if (isSuccessfulPayment) {
      if (globalPollingState.isPolling) {
        setIsPollingAfterStripe(true);
      } else {
        globalPollingState.isPolling = true;
        setIsPollingAfterStripe(true);
        
        globalPollingState.pollingInterval = window.setInterval(() => {
          fetchSubscription();
        }, 3000); // Poll every 3 seconds
        
        // Stop polling after 60 seconds max
        globalPollingState.pollingTimeout = window.setTimeout(() => {
          stopGlobalPolling();
          if (isMounted) {
            setIsPollingAfterStripe(false);
          }
          cleanupStripeParams();
        }, 60000);
      }
    }

    return () => {
      isMounted = false;
      // Only stop polling if this is the last component unmounting
      // In practice, we'll let the timeout handle cleanup
    };
  }, []); // Empty dependency array to run only once

  return { 
    subscription, 
    loading, 
    isPollingAfterStripe,
    subscriptionStatus: subscription?.status 
  };
}

export function hasFeature(subscription: any, feature: string): boolean {
  if (!subscription?.features) return false;
  const featureData = subscription.features.find(
    (f: any) => f.feature === feature
  );
  return featureData ? featureData.limit > 0 : false;
}

export function getFeatureLimit(subscription: any, feature: string): number {
  if (!subscription?.features) return 0;
  const featureData = subscription.features.find(
    (f: any) => f.feature === feature
  );
  return featureData ? featureData.limit : 0;
}

// Add this helper to identify the free plan
export function isFreePlan(plan: Plan | string): boolean {
  if (typeof plan === 'string') {
    return plan === 'price_free' || plan.toLowerCase() === 'free';
  }
  return (
    plan.stripe_price_id === 'price_free' ||
    plan.name === 'pricing.plans.free.name' ||
    plan.name.toLowerCase() === 'free' ||
    plan.price === 0
  );
}

// Helper function to get plan level for upgrade validation
export function getPlanLevel(plan: Plan | string): number {
  let planName: string;
  
  if (typeof plan === 'string') {
    planName = plan.toLowerCase();
  } else {
    planName = plan.name.toLowerCase();
  }
  
  if (planName.includes('free') || planName === 'pricing.plans.free.name') return 0;
  if (planName.includes('basic') || planName.includes('bàsic') || planName === 'pricing.plans.basic.name') return 1;
  if (planName.includes('professional') || planName === 'pricing.plans.professional.name') return 2;
  if (planName.includes('enterprise') || planName === 'pricing.plans.enterprise.name') return 3;
  
  return 0; // default to free level
}

// Helper function to check if upgrade is allowed (target level must be higher than current)
export function isUpgradeAllowed(currentPlan: Plan | string | null, targetPlan: Plan | string): boolean {
  if (!currentPlan) return true; // No current plan, any plan is allowed
  
  const currentLevel = getPlanLevel(currentPlan);
  const targetLevel = getPlanLevel(targetPlan);
  
  return targetLevel > currentLevel;
}

export async function checkAndUpdateSubscriptionStatus(subscriptionId: string) {
  try {
    
    // Call Stripe API to get current subscription status
    const { data, error } = await supabase.functions.invoke('check-subscription-status', {
      body: { subscriptionId }
    });

    if (error) {
      console.error('❌ Error checking subscription status:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('❌ Error in checkAndUpdateSubscriptionStatus:', error);
    return null;
  }
}