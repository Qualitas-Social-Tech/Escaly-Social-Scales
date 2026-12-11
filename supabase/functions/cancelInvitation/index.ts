import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { organizationId, email, actorUserId } = await req.json();

    if (!organizationId || !email || !actorUserId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client with service role key
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Verify the actor is an admin of the organization
    const { data: membership } = await supabase
      .from('organization_members')
      .select('role')
      .eq('organization_id', organizationId)
      .eq('user_id', actorUserId)
      .single();

    if (!membership || membership.role !== 'ADMIN') {
      return new Response(
        JSON.stringify({ error: 'UNAUTHORIZED' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get the invitation details before cancelling
    const { data: invitation } = await supabase
      .from('organization_invitations')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('email', email)
      .eq('status', 'PENDING')
      .single();

    if (!invitation) {
      return new Response(
        JSON.stringify({ error: 'INVITATION_NOT_FOUND' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Cancel the invitation by updating status to CANCELLED
    const { error: updateError } = await supabase
      .from('organization_invitations')
      .update({ status: 'CANCELLED' })
      .eq('id', invitation.id);

    if (updateError) {
      console.error('Error cancelling invitation:', updateError);
      return new Response(
        JSON.stringify({ error: 'DATABASE_ERROR' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log the action in audit_logs
    await supabase
      .from('audit_logs')
      .insert({
        organization_id: organizationId,
        user_id: actorUserId,
        action: 'invitation_cancelled',
        details: { 
          invitationId: invitation.id,
          email: email 
        }
      });

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in cancelInvitation function:', error);
    return new Response(
      JSON.stringify({ error: 'INTERNAL_ERROR' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}); 