// @deno-types="jsr:@supabase/functions-js/edge-runtime.d.ts"
import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from "jsr:@supabase/supabase-js";

serve(async (req) => {
  const { userId, orgInfo } = await req.json();

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // 1. Create organization
  const { data: org, error: orgError } = await supabase
    .from("organizations")
    .insert([{ ...orgInfo }])
    .select("*")
    .single();
  if (orgError) return new Response(JSON.stringify({ error: orgError.message }), { status: 400 });

  // 2. Add user as ORGANIZATION_ADMIN
  const { error: memberError } = await supabase
    .from("organization_members")
    .insert([
      {
        organization_id: org.id,
        user_id: userId,
        status: "ACTIVE",
        joined_at: new Date().toISOString(),
        role: "ADMIN",
      },
    ]);
  if (memberError) return new Response(JSON.stringify({ error: memberError.message }), { status: 400 });

  // 3. Update user_profiles
  const { error: profileError } = await supabase
    .from("user_profiles")
    .update({ organization_id: org.id })
    .eq("user_id", userId);
  if (profileError) return new Response(JSON.stringify({ error: profileError.message }), { status: 400 });

  // 4. Update all beneficiaries
  const { error: benError } = await supabase
    .from("beneficiaries")
    .update({ organization_id: org.id })
    .eq("user_id", userId);
  if (benError) return new Response(JSON.stringify({ error: benError.message }), { status: 400 });

  // 5. Update all assessments
  const { error: assError } = await supabase
    .from("assessments")
    .update({ organization_id: org.id })
    .eq("user_id", userId);
  if (assError) return new Response(JSON.stringify({ error: assError.message }), { status: 400 });

  // 6. (Optional) Log audit event
  await supabase.from("organization_audit_logs").insert([
    {
      organization_id: org.id,
      user_id: userId,
      action_type: "organization_created",
      action_details: { orgInfo },
    },
  ]);

  return new Response(JSON.stringify({ organization: org }), { status: 200 });
}); 