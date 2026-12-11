import { supabase, UserProfile, Organization, OrganizationMember, OrganizationAuditLog } from './supabase';

// Fetch the current user's organization context and role
export async function getUserOrganizationContext(userId: string) {
  // Get user profile - use maybeSingle() to handle cases where profile doesn't exist yet
  const { data: profile, error: profileError } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  
  if (profileError) throw profileError;

  // If no profile exists or no organization, return INDEPENDENT
  if (!profile || !profile.organization_id) {
    return { role: 'INDEPENDENT', organization: null, member: null };
  }

  // Get organization
  const { data: organization, error: orgError } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', profile.organization_id)
    .single();
  if (orgError) throw orgError;

  // Get organization member record
  const { data: member, error: memberError } = await supabase
    .from('organization_members')
    .select('*')
    .eq('organization_id', profile.organization_id)
    .eq('user_id', userId)
    .single();
  if (memberError) throw memberError;

  // Determine role
  let role = 'ORGANIZATION_MEMBER';
  if (member.role === 'ADMIN') {
    role = 'ORGANIZATION_ADMIN';
  }

  return { role, organization, member };
}

// Invite a professional to the organization
export async function inviteProfessional(organizationId: string, email: string, invitedBy: string) {
  // 1. Check if user exists
  const { data: existingUser, error: userError } = await supabase
    .from('user_profiles')
    .select('user_id')
    .eq('email', email)
    .single();
  if (userError && userError.code !== 'PGRST116') throw userError;
  if (existingUser && existingUser.user_id) {
    // 2. Add to organization_members with status PENDING
    const { data: member, error: memberError } = await supabase
      .from('organization_members')
      .insert([
        {
          organization_id: organizationId,
          user_id: existingUser.user_id,
          status: 'PENDING',
          invited_by: invitedBy,
          invited_at: new Date().toISOString(),
        },
      ]);
    if (memberError) throw memberError;
    // 3. Log audit event
    await logOrganizationAuditEvent(organizationId, invitedBy, 'professional_invited', { email });
    // 4. Send invitation email (handled elsewhere)
    return member;
  } else {
    // Handle invitation for new user (send invite email, wait for registration, then add to org)
    // This part should be implemented with Supabase Auth admin API and a registration flow
    throw new Error('User does not exist. Implement invite and registration flow.');
  }
}

// Remove a professional from the organization
export async function removeProfessional(organizationId: string, userId: string, removedBy: string) {
  const { error } = await supabase
    .from('organization_members')
    .update({ status: 'INACTIVE' })
    .eq('organization_id', organizationId)
    .eq('user_id', userId);
  if (error) throw error;
  await logOrganizationAuditEvent(organizationId, removedBy, 'professional_removed', { userId });
}

// Reactivate a professional
export async function reactivateProfessional(organizationId: string, userId: string, reactivatedBy: string) {
  const { error } = await supabase
    .from('organization_members')
    .update({ status: 'ACTIVE' })
    .eq('organization_id', organizationId)
    .eq('user_id', userId);
  if (error) throw error;
  await logOrganizationAuditEvent(organizationId, reactivatedBy, 'professional_reactivated', { userId });
}

// Log an audit event
export async function logOrganizationAuditEvent(organizationId: string, userId: string, actionType: string, actionDetails: any) {
  await supabase.from('organization_audit_logs').insert([
    {
      organization_id: organizationId,
      user_id: userId,
      action_type: actionType,
      action_details: actionDetails,
    },
  ]);
}

// Utility: create a beneficiary with organization context
export async function createBeneficiaryWithOrg(beneficiary: any, organizationId: string) {
  const { data, error } = await supabase
    .from('beneficiaries')
    .insert({ ...beneficiary, organization_id: organizationId });
  if (error) throw error;
  return data;
}

// Utility: create an assessment with organization context
export async function createAssessmentWithOrg(assessment: any, organizationId: string) {
  const { data, error } = await supabase
    .from('assessments')
    .insert({ ...assessment, organization_id: organizationId });
  if (error) throw error;
  return data;
}

// Utility: update a beneficiary with organization context and audit log
export async function updateBeneficiaryWithOrg(beneficiaryId: string, updates: any, organizationId: string, userId: string) {
  const { data, error } = await supabase
    .from('beneficiaries')
    .update(updates)
    .eq('id', beneficiaryId)
    .eq('organization_id', organizationId)
    .select()
    .single();
  if (error) throw error;
  await logOrganizationAuditEvent(organizationId, userId, 'beneficiary_updated', { beneficiaryId, updates });
  return data;
}

// Utility: update an assessment with organization context and audit log
export async function updateAssessmentWithOrg(assessmentId: string, updates: any, organizationId: string, userId: string) {
  const { data, error } = await supabase
    .from('assessments')
    .update(updates)
    .eq('id', assessmentId)
    .eq('organization_id', organizationId)
    .select()
    .single();
  if (error) throw error;
  
  // Get beneficiary information for more detailed audit logging
  const { data: beneficiaryData } = await supabase
    .from('beneficiaries')
    .select('name')
    .eq('id', data.beneficiary_id)
    .single();
  
  await logOrganizationAuditEvent(organizationId, userId, 'assessment_updated', { 
    assessmentId, 
    updates,
    beneficiaryAlias: beneficiaryData?.name || null
  });
  return data;
} 