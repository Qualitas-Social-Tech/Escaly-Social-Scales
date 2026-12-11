import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { Users, UserPlus, Trash2, RefreshCw, Shield, Loader2 } from 'lucide-react';
import { Language } from '../lib/i18n/types';

interface Professional {
  user_id: string;
  name: string;
  email: string;
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE';
  joined_at: string | null;
  last_login: string | null;
  role: 'ADMIN' | 'USER';
}

// Helper to get the Edge Function URL
const FUNCTIONS_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL || 'https://<your-project-ref>.functions.supabase.co';

export default function ProfessionalsTab({ organizationId, isAdmin }: { organizationId: string, isAdmin: boolean }) {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteLanguage, setInviteLanguage] = useState<Language>('en');
  const [inviteError, setInviteError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const { t, language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [pendingInvites, setPendingInvites] = useState<any[]>([]);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState<string | null>(null);
  const [showReactivateConfirm, setShowReactivateConfirm] = useState<string | null>(null);
  const [showCancelInviteConfirm, setShowCancelInviteConfirm] = useState<string | null>(null);

  // Set default language when modal opens
  useEffect(() => {
    if (inviteModalOpen) {
      setInviteLanguage(language);
    }
  }, [inviteModalOpen, language]);

  useEffect(() => {
    fetchProfessionals();
    fetchPendingInvites();
  }, [organizationId]);

  // Expose refresh function globally for other components
  useEffect(() => {
    (window as any).refreshProfessionals = () => {
      fetchProfessionals();
      fetchPendingInvites();
    };
    return () => {
      delete (window as any).refreshProfessionals;
    };
  }, []);

  async function fetchProfessionals() {
    setLoading(true);
    
    // First, get all organization members
    const { data: members, error: membersError } = await supabase
      .from('organization_members')
      .select('user_id, status, joined_at, role')
      .eq('organization_id', organizationId);
    
    if (membersError) {
      console.error('Error fetching organization members:', membersError);
      setProfessionals([]);
      setLoading(false);
      return;
    }
    
    if (!members || members.length === 0) {
      setProfessionals([]);
      setLoading(false);
      return;
    }
    
    // Get all user IDs
    const userIds = members.map(m => m.user_id);
    
    // Then fetch user profiles for all users
    const { data: profiles, error: profilesError } = await supabase
      .from('user_profiles')
      .select('user_id, name, email, last_login, updated_at')
      .in('user_id', userIds);
    
    if (profilesError) {
      console.error('Error fetching user profiles:', profilesError);
      // Continue with empty profiles rather than failing completely
    }
    
    // Combine the data
    const transformedData = members.map((member: any) => {
      const profile = profiles?.find(p => p.user_id === member.user_id);
      
      return {
        user_id: member.user_id,
        name: profile?.name || '',
        email: profile?.email || '',
        status: member.status,
        joined_at: member.joined_at,
        last_login: profile?.last_login || null,
        role: member.role,
      };
    });
    
    setProfessionals(transformedData);
    setLoading(false);
  }

  async function fetchPendingInvites() {
    const { data, error } = await supabase
      .from('organization_invitations')
      .select('email, invited_at, status')
      .eq('organization_id', organizationId)
      .eq('status', 'PENDING');
    if (error || !data) {
      setPendingInvites([]);
      return;
    }
    setPendingInvites(data);
  }

  async function handleInvite() {
    setActionLoading(true);
    setInviteError('');
    // Get current user to log who performed the action
    const { data: { user } } = await supabase.auth.getUser();
    // Call Edge Function or backend utility to invite
    const res = await fetch(`${FUNCTIONS_BASE_URL}/inviteProfessional`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        organizationId, 
        email: inviteEmail, 
        language: inviteLanguage,
        invitedBy: user?.id // User performing the invitation
      }),
    });
    if (!res.ok) {
      try {
        const errorData = await res.json();
        const errorCode = errorData.error;
        
        // Handle specific error codes
        switch (errorCode) {
          case 'ALREADY_ORGANIZATION_MEMBER':
            setInviteError(t('professionals.error_already_organization_member'));
            break;
          case 'ALREADY_PENDING_INVITATION':
            setInviteError(t('professionals.error_already_pending_invitation'));
            break;
          case 'ALREADY_HAS_SUBSCRIPTION':
            setInviteError(t('professionals.error_already_has_subscription'));
            break;
          default:
            setInviteError(errorCode || t('professionals.invite_error'));
        }
      } catch {
        setInviteError(t('professionals.invite_error'));
      }
    } else {
      setInviteModalOpen(false);
      setInviteEmail('');
      setInviteLanguage(language); // Reset to current user language
      // Refresh both professionals and pending invites
      fetchProfessionals();
      fetchPendingInvites();
    }
    setActionLoading(false);
  }

  async function handleRemove(userId: string) {
    setActionLoading(true);
    // Get current user to log who performed the action
    const { data: { user } } = await supabase.auth.getUser();
    // Call backend utility or Edge Function to remove
    await fetch(`${FUNCTIONS_BASE_URL}/removeProfessional`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        organizationId, 
        userId, // User being removed
        actorUserId: user?.id // User performing the action
      }),
    });
    fetchProfessionals();
    setActionLoading(false);
  }

  async function handleReactivate(userId: string) {
    setActionLoading(true);
    // Get current user to log who performed the action
    const { data: { user } } = await supabase.auth.getUser();
    await fetch(`${FUNCTIONS_BASE_URL}/reactivateProfessional`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        organizationId, 
        userId, // User being reactivated
        actorUserId: user?.id // User performing the action
      }),
    });
    fetchProfessionals();
    setActionLoading(false);
  }

  async function handleCancelInvite(email: string) {
    setActionLoading(true);
    // Get current user to log who performed the action
    const { data: { user } } = await supabase.auth.getUser();
    await fetch(`${FUNCTIONS_BASE_URL}/cancelInvitation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        organizationId, 
        email, // Email of the invitation being cancelled
        actorUserId: user?.id // User performing the action
      }),
    });
    fetchPendingInvites();
    setActionLoading(false);
  }

  const filteredProfessionals = professionals.filter((p) =>
    (p.name + ' ' + p.email).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="h-8 w-8 text-primary" />
            {t('professionals.tab_title')}
          </h1>
          <p className="mt-2 text-sm text-gray-700">
            {t('professionals.subtitle')}
          </p>
        </div>
        {isAdmin && (
          <div className="mt-4 sm:mt-0">
            <button
              onClick={() => setInviteModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              {t('professionals.invite_button')}
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">{t('professionals.loading')}</div>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary">
                <Users className="h-5 w-5" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                placeholder={t('professionals.search_placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('professionals.name')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('professionals.email')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('professionals.status')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('professionals.joined_at')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('professionals.last_login')}</th>
                  {isAdmin && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('professionals.actions')}</th>}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProfessionals.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 6 : 5} className="px-6 py-4 text-center text-gray-400">
                      {t('professionals.no_professionals')}
                    </td>
                  </tr>
                ) : (
                  filteredProfessionals.map((p) => (
                    <tr key={p.user_id}>
                      <td className="px-6 py-4 whitespace-nowrap flex items-center gap-2">
                        {p.role === 'ADMIN' ? <Shield className="h-4 w-4 text-primary" /> : null}
                        {p.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{p.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${p.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : p.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-500'}`}>{t('professionals.status_' + p.status.toLowerCase())}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{p.joined_at ? new Date(p.joined_at).toLocaleDateString() : ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{p.last_login ? new Date(p.last_login).toLocaleString() : ''}</td>
                      {isAdmin && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          {p.role === 'ADMIN' ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">{t('professionals.admin')}</span>
                          ) : p.status === 'INACTIVE' ? (
                            showReactivateConfirm === p.user_id ? (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    handleReactivate(p.user_id);
                                    setShowReactivateConfirm(null);
                                  }}
                                  disabled={actionLoading}
                                  className="text-sm text-green-600 hover:text-green-700"
                                >
                                  {t('common.confirm')}
                                </button>
                                <button
                                  onClick={() => setShowReactivateConfirm(null)}
                                  className="text-sm text-gray-500 hover:text-primary"
                                >
                                  {t('common.cancel')}
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setShowReactivateConfirm(p.user_id)}
                                disabled={actionLoading}
                                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-md bg-green-100 text-green-800 hover:bg-green-200 transition"
                              >
                                <RefreshCw className="h-4 w-4 mr-1" />
                                {t('professionals.reactivate_button')}
                              </button>
                            )
                          ) : (
                            showRemoveConfirm === p.user_id ? (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    handleRemove(p.user_id);
                                    setShowRemoveConfirm(null);
                                  }}
                                  disabled={actionLoading}
                                  className="text-sm text-red-600 hover:text-red-700"
                                >
                                  {t('common.confirm')}
                                </button>
                                <button
                                  onClick={() => setShowRemoveConfirm(null)}
                                  className="text-sm text-gray-500 hover:text-primary"
                                >
                                  {t('common.cancel')}
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setShowRemoveConfirm(p.user_id)}
                                disabled={actionLoading}
                                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-md bg-red-100 text-red-800 hover:bg-red-200 transition"
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                {t('professionals.remove_button')}
                              </button>
                            )
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Invite Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
          <div className="relative p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {t('professionals.invite_modal_title')}
              </h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="invite-email" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('professionals.invite_email_label')}
                  </label>
                  <input
                    id="invite-email"
                    type="email"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                    placeholder={t('professionals.invite_email_placeholder')}
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                </div>
                
                <div>
                  <label htmlFor="invite-language" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('professionals.invite_language_label')}
                  </label>
                  <select
                    id="invite-language"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                    value={inviteLanguage}
                    onChange={(e) => setInviteLanguage(e.target.value as Language)}
                  >
                    <option value="en">{t('professionals.language_english')}</option>
                    <option value="es">{t('professionals.language_spanish')}</option>
                    <option value="ca">{t('professionals.language_catalan')}</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {t('professionals.invite_language_help')}
                  </p>
                </div>
                
                {inviteError && (
                  <div className="text-red-600 text-sm">{inviteError}</div>
                )}
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setInviteModalOpen(false);
                    setInviteEmail('');
                    setInviteLanguage(language);
                    setInviteError('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  disabled={actionLoading}
                >
                  {t('professionals.cancel')}
                </button>
                <button
                  onClick={handleInvite}
                  disabled={!inviteEmail || actionLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {actionLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {t('professionals.send_invite')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold mt-6 mb-4">{t('professionals.pending')}</h2>
      {pendingInvites.length > 0 ? (
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('professionals.email')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('professionals.invited_at')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('professionals.status')}
                </th>
                {isAdmin && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('professionals.actions')}</th>}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pendingInvites.map((invite) => (
                <tr key={invite.email} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{invite.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {invite.invited_at ? new Date(invite.invited_at).toLocaleDateString() : '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      {t('professionals.status_pending')}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      {showCancelInviteConfirm === invite.email ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              handleCancelInvite(invite.email);
                              setShowCancelInviteConfirm(null);
                            }}
                            disabled={actionLoading}
                            className="text-sm text-red-600 hover:text-red-700"
                          >
                            {t('common.confirm')}
                          </button>
                          <button
                            onClick={() => setShowCancelInviteConfirm(null)}
                            className="text-sm text-gray-500 hover:text-primary"
                          >
                            {t('common.cancel')}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowCancelInviteConfirm(invite.email)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-md bg-red-100 text-red-800 hover:bg-red-200 transition"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          {t('professionals.cancel_button')}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
          <p className="text-gray-500 text-center">{t('professionals.no_pending_invites')}</p>
        </div>
      )}
    </div>
  );
}
