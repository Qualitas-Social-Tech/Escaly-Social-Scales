// @deno-types="jsr:@supabase/functions-js/edge-runtime.d.ts"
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
  const { organizationId, userId, actorUserId } = await req.json();
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Get user profile information for the user being reactivated (for audit details)
  const { data: userProfile } = await supabase
    .from("user_profiles")
    .select("name, email")
    .eq("user_id", userId)
    .single();

  // Set status to ACTIVE
  const { error } = await supabase
    .from("organization_members")
    .update({ status: "ACTIVE" })
    .eq("organization_id", organizationId)
    .eq("user_id", userId);
  if (error) return withCors(new Response(JSON.stringify({ error: error.message }), { status: 400 }), req);

  // Log audit event with meaningful details
  // Note: user_id should be the actor (person performing the action), not the target
  await supabase.from("organization_audit_logs").insert([
    {
      organization_id: organizationId,
      user_id: actorUserId || userId, // Use actorUserId if provided, fallback to userId for backward compatibility
      action_type: "professional_reactivated",
      action_details: {
        reactivatedUserId: userId,
        reactivatedUserName: userProfile?.name || null,
        reactivatedUserEmail: userProfile?.email || null
      },
    },
  ]);

  return withCors(new Response(JSON.stringify({ success: true }), { status: 200 }), req);
}); 