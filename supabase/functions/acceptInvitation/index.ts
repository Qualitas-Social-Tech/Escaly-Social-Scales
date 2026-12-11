import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from "jsr:@supabase/supabase-js";

function withCors(res: Response, req: Request) {
  // Allow multiple origins (comma-separated in ALLOWED_ORIGIN)
  const allowedOrigins = (Deno.env.get('ALLOWED_ORIGIN') || '*').split(',');
  const requestOrigin = req.headers.get('origin') || req.headers.get('Origin');
  const headers = new Headers(res.headers);

  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    headers.set('Access-Control-Allow-Origin', requestOrigin);
  } else if (allowedOrigins.includes('*')) {
    headers.set('Access-Control-Allow-Origin', '*');
  }
  headers.set('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return new Response(res.body, { ...res, headers });
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return withCors(new Response(null, { status: 204 }), req);
  }
  
  const { token, userId } = await req.json();
  
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // First, let's check if there's ANY invitation with this token (regardless of status)
  const { data: allInvitations, error: allInvitationsError } = await supabase
    .from("organization_invitations")
    .select("*")
    .eq("token", token);
  

  // Find the invitation
  const { data: invitation, error: inviteError } = await supabase
    .from("organization_invitations")
    .select("*")
    .eq("token", token)
    .eq("status", "PENDING")
    .single();
    
  
  if (inviteError || !invitation) {
    console.error('REJECTING: Invalid or expired invitation');
    console.error('Error details:', inviteError);
    return withCors(new Response(JSON.stringify({ error: "Invalid or expired invitation." }), { status: 400 }), req);
  }

  // Get user auth data to ensure profile is populated
  const { data: authUser, error: authError } = await supabase.auth.admin.getUserById(userId);
  if (authError || !authUser.user) {
    console.error('REJECTING: User not found in auth system');
    console.error('Auth error:', authError);
    return withCors(new Response(JSON.stringify({ error: "User not found in auth system." }), { status: 400 }), req);
  }

  // Ensure user profile exists and is up to date
  const { data: existingProfile, error: profileCheckError } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (!existingProfile) {
    // Create user profile if it doesn't exist
    // Extract name from email if not available in user_metadata
    const userEmail = authUser.user.email || invitation.email;
    const extractedName = userEmail ? userEmail.split('@')[0] : 'User';
    
    const { error: createProfileError } = await supabase
      .from("user_profiles")
      .insert([
        {
          user_id: userId,
          email: userEmail,
          name: authUser.user.user_metadata?.name || authUser.user.user_metadata?.full_name || extractedName,
          last_login: new Date().toISOString(),
        },
      ]);
    if (createProfileError) {
      console.error("Error creating user profile:", createProfileError);
      // Continue anyway as this is not critical for invitation acceptance
    }
  } else {
    // Update existing profile with latest activity
    const { error: updateProfileError } = await supabase
      .from("user_profiles")
      .update({
        last_login: new Date().toISOString(),
        email: authUser.user.email || existingProfile.email, // Ensure email is set
      })
      .eq("user_id", userId);
    if (updateProfileError) {
      console.error("Error updating user profile:", updateProfileError);
      // Continue anyway as this is not critical for invitation acceptance
    }
  }

  // Add user to organization_members as ACTIVE
  const { error: memberError } = await supabase
    .from("organization_members")
    .insert([
      {
        organization_id: invitation.organization_id,
        user_id: userId,
        status: "ACTIVE",
        joined_at: new Date().toISOString(),
        role: "MEMBER",
      },
    ]);
  if (memberError) {
    console.error('ERROR adding to organization_members:', memberError);
    return withCors(new Response(JSON.stringify({ error: memberError.message }), { status: 400 }), req);
  }

  // Mark invitation as ACCEPTED
  const { error: updateError } = await supabase
    .from("organization_invitations")
    .update({ status: "ACCEPTED", accepted_at: new Date().toISOString() })
    .eq("id", invitation.id);
  if (updateError) {
    console.error('ERROR updating invitation status:', updateError);
    return withCors(new Response(JSON.stringify({ error: updateError.message }), { status: 400 }), req);
  }

  // Log audit event
  await supabase.from("organization_audit_logs").insert([
    {
      organization_id: invitation.organization_id,
      user_id: userId,
      action_type: "professional_accepted_invite",
      action_details: { email: invitation.email, token },
    },
  ]);

  return withCors(new Response(JSON.stringify({ success: true, organizationId: invitation.organization_id }), { status: 200 }), req);
}); 