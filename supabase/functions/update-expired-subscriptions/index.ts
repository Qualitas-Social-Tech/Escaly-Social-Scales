import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders } from '../_shared/cors.ts';

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Get all subscriptions that need to be updated
    const { data: expiredSubscriptions, error: queryError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('status', 'active')
      .or(`current_period_end.lt.${new Date().toISOString()},and(cancel_at_period_end.eq.true,current_period_end.lt.${new Date().toISOString()})`);

    if (queryError) {
      throw queryError;
    }

    if (!expiredSubscriptions || expiredSubscriptions.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No expired subscriptions found' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // Update expired subscriptions to 'canceled' status
    const { error: updateError } = await supabase
      .from('subscriptions')
      .update({ status: 'canceled' })
      .in(
        'id',
        expiredSubscriptions.map((sub) => sub.id)
      );

    if (updateError) {
      throw updateError;
    }

    return new Response(
      JSON.stringify({
        message: `Updated ${expiredSubscriptions.length} expired subscriptions`,
        updated: expiredSubscriptions,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error updating expired subscriptions:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error.message,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
}); 