// @deno-types="jsr:@supabase/functions-js/edge-runtime.d.ts"
import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from "jsr:@supabase/supabase-js";
import { SendGridProvider, EmailPayload } from './emailProvider.ts';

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
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

function generateToken(length = 32) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < length; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

// Email templates for different languages
const emailTemplates = {
  en: {
    subject: (orgName: string) => `You've been invited to join ${orgName}`,
    existingUserBody: (orgName: string, inviteLink: string) => `You have been invited to join ${orgName} as a professional.

Please click the following link to accept your invitation:
<a href="${inviteLink}">Accept Invitation</a>

This invitation will expire in 7 days.

Best regards,
The Escaly Team`,
    newUserBody: (orgName: string, inviteLink: string) => `You have been invited to join ${orgName} as a professional.

Please click the following link to accept your invitation:
<a href="${inviteLink}">Accept Invitation</a>

If you don't have an account yet, you'll be able to create one during the process.

This invitation will expire in 7 days.

Best regards,
The Escaly Team`
  },
  es: {
    subject: (orgName: string) => `Has sido invitado a unirte a ${orgName}`,
    existingUserBody: (orgName: string, inviteLink: string) => `Has sido invitado a unirte a ${orgName} como profesional.

Por favor, haz clic en el siguiente enlace para aceptar tu invitación:
<a href="${inviteLink}">Aceptar Invitación</a>

Esta invitación expirará en 7 días.

Saludos cordiales,
El equipo de Escaly`,
    newUserBody: (orgName: string, inviteLink: string) => `Has sido invitado a unirte a ${orgName} como profesional.

Por favor, haz clic en el siguiente enlace para aceptar tu invitación:
<a href="${inviteLink}">Aceptar Invitación</a>

Si aún no tienes una cuenta, podrás crear una durante el proceso.

Esta invitación expirará en 7 días.

Saludos cordiales,
El equipo de Escaly`
  },
  ca: {
    subject: (orgName: string) => `Has estat convidat a unir-te a ${orgName}`,
    existingUserBody: (orgName: string, inviteLink: string) => `Has estat convidat a unir-te a ${orgName} com a professional.

Si us plau, fes clic al següent enllaç per acceptar la teva invitació:
<a href="${inviteLink}">Acceptar Invitació</a>

Aquesta invitació expirarà en 7 dies.

Salutacions cordials,
L'equip d'Escaly`,
    newUserBody: (orgName: string, inviteLink: string) => `Has estat convidat a unir-te a ${orgName} com a professional.

Si us plau, fes clic al següent enllaç per acceptar la teva invitació:
<a href="${inviteLink}">Acceptar Invitació</a>

Si encara no tens un compte, podràs crear-ne un durant el procés.

Aquesta invitació expirarà en 7 dies.

Salutacions cordials,
L'equip d'Escaly`
  }
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return withCors(new Response(null, { status: 204 }), req);
  }
  const { organizationId, email, invitedBy, language = 'en' } = await req.json();
  
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Set up email provider (SendGrid for now)
  const sendgridApiKey = Deno.env.get('SENDGRID_API_KEY') || '';
  const sendgridFrom = Deno.env.get('SENDGRID_FROM') || 'noreply@example.com';
  const emailProvider = new SendGridProvider(sendgridApiKey, sendgridFrom);

  // Get the app URL from environment variable or default
  const appUrl = Deno.env.get('APP_URL') || 'https://example.com';

  // Get organization details
  const { data: organizationData, error: orgError } = await supabase
    .from("organizations")
    .select("name")
    .eq("id", organizationId)
    .single();
  if (orgError) {
    return withCors(new Response(JSON.stringify({ error: orgError.message }), { status: 400 }), req);
  }

  // Check if user exists and has subscription - using RPC since auth.admin is not available in Edge Functions
  let userInfo: any = null;
  try {
    const { data, error } = await supabase.rpc('check_user_subscription_by_email', { 
      user_email: email 
    });
    
    if (!error && data && data.length > 0) {
      userInfo = data[0]; // Get first (should be only) result
    }
  } catch (err) {
    // Continue - user probably doesn't exist
  }

  // Check for existing organization membership (if user exists)
  if (userInfo && userInfo.user_id) {
    const { data: existingMember, error: memberCheckError } = await supabase
      .from("organization_members")
      .select("user_id, status")
      .eq("organization_id", organizationId)
      .eq("user_id", userInfo.user_id)
      .single();
    
    if (existingMember) {
      return withCors(new Response(JSON.stringify({ error: "ALREADY_ORGANIZATION_MEMBER" }), { status: 400 }), req);
    }

    // Check if user has an active subscription
    if (userInfo.has_active_subscription) {
      return withCors(new Response(JSON.stringify({ error: "ALREADY_HAS_SUBSCRIPTION" }), { status: 400 }), req);
    }
  }

  // Also check user_profiles for backward compatibility and existing invitations
  const { data: userProfile, error: userError } = await supabase
    .from("user_profiles")
    .select("user_id")
    .eq("email", email)
    .single();

  // Check for pending invitations by email
  const { data: existingInvitation, error: inviteCheckError } = await supabase
    .from("organization_invitations")
    .select("email")
    .eq("organization_id", organizationId)
    .eq("email", email)
    .eq("status", "PENDING")
    .single();
  
  if (existingInvitation) {
    return withCors(new Response(JSON.stringify({ error: "ALREADY_PENDING_INVITATION" }), { status: 400 }), req);
  }

  // Get email templates for the selected language
  const template = emailTemplates[language as keyof typeof emailTemplates] || emailTemplates.en;

  // If user exists, they should get email-based invitation
  if (userProfile && userProfile.user_id && !userError) {
    // User exists: create invitation in organization_invitations (NOT organization_members)
    // This way they appear in pending invitations until they accept
    const token = generateToken();
    const { error: inviteError } = await supabase
      .from("organization_invitations")
      .insert([
        {
          organization_id: organizationId,
          email,
          token,
          language,
          invited_by: invitedBy || null,
          status: "PENDING",
        },
      ]);
    if (inviteError) {
      return withCors(new Response(JSON.stringify({ error: inviteError.message }), { status: 400 }), req);
    }

    // Log audit event
    await supabase.from("organization_audit_logs").insert([
      {
        organization_id: organizationId,
        user_id: invitedBy || null,
        action_type: "professional_invited",
        action_details: { email, token, language },
      },
    ]);

    // Send invitation email (existing user) with token-based link
    const inviteLink = `${appUrl}/#/join-organization?token=${token}&email=${encodeURIComponent(email)}&lang=${language}`;
    
    const emailPayload: EmailPayload = {
      to: email,
      subject: template.subject(organizationData.name),
      text: template.existingUserBody(organizationData.name, inviteLink).replace(/<a href="([^"]+)">([^<]+)<\/a>/g, '$2: $1'),
      html: `<html><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        ${template.existingUserBody(organizationData.name, inviteLink).replace(/\n/g, '<br>')}
      </body></html>`
    };
    await emailProvider.sendEmail(emailPayload);
    return withCors(new Response(JSON.stringify({ success: true, invited: "existing" }), { status: 200 }), req);
  }

  // User does not exist: create invitation
  const token = generateToken();
  const { error: inviteError } = await supabase
    .from("organization_invitations")
    .insert([
      {
        organization_id: organizationId,
        email,
        token,
        language,
        invited_by: invitedBy || null,
      },
    ]);
  if (inviteError) {
    return withCors(new Response(JSON.stringify({ error: inviteError.message }), { status: 400 }), req);
  }
  
  // Log audit event
  await supabase.from("organization_audit_logs").insert([
    {
      organization_id: organizationId,
      user_id: invitedBy || null,
      action_type: "professional_invited",
      action_details: { email, token, language },
    },
  ]);
  
  // Send professional invitation email
  const inviteLink = `${appUrl}/#/join-organization?token=${token}&email=${encodeURIComponent(email)}&lang=${language}`;
  
  const emailPayload: EmailPayload = {
    to: email,
    subject: template.subject(organizationData.name),
    text: template.newUserBody(organizationData.name, inviteLink).replace(/<a href="([^"]+)">([^<]+)<\/a>/g, '$2: $1'),
    html: `<html><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      ${template.newUserBody(organizationData.name, inviteLink).replace(/\n/g, '<br>')}
    </body></html>`
  };
  await emailProvider.sendEmail(emailPayload);
  return withCors(new Response(JSON.stringify({ success: true, invited: "new" }), { status: 200 }), req);
});