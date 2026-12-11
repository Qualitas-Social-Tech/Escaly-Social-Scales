import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { CheckCircle, XCircle, Loader2, AlertCircle, Users } from 'lucide-react';
import { Language } from '../lib/i18n/types';

export default function JoinOrganizationPage() {
  const { t, setLanguage } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'notoken' | 'notloggedin' | 'validating'>('validating');
  const [error, setError] = useState('');

  // Helper to get token from URL
  function getToken() {
    const params = new URLSearchParams(location.search);
    return params.get('token');
  }

  // Helper to get email from URL (for existing users)
  function getEmail() {
    const params = new URLSearchParams(location.search);
    return params.get('email');
  }

  // Helper to get language from URL
  function getLanguage() {
    const params = new URLSearchParams(location.search);
    return params.get('lang') as Language;
  }

  // Set language from URL parameter when component mounts
  useEffect(() => {
    const urlLanguage = getLanguage();
    if (urlLanguage && ['en', 'es', 'ca'].includes(urlLanguage)) {
      setLanguage(urlLanguage);
    }
  }, [setLanguage, location.search]);

  const handleGoToLogin = () => {
    const token = getToken();
    const email = getEmail();
    const language = getLanguage();
    
    // Store invitation data in localStorage to retrieve after login/signup
    if (token) {
      localStorage.setItem('pendingInvitationToken', token);
    }
    if (email) {
      localStorage.setItem('pendingInvitationEmail', email);
    }
    if (language) {
      localStorage.setItem('pendingInvitationLanguage', language);
    }
    
    if (token) {
      // For token-based invitations, redirect to signup with parameters preserved
      const params = new URLSearchParams();
      params.set('signup', 'true');
      if (token) params.set('token', token);
      if (email) params.set('email', email);
      if (language) params.set('lang', language);
      window.location.href = `/?${params.toString()}`;
    } else if (email) {
      // For email-based invitations, redirect to login with email preserved
      const params = new URLSearchParams();
      params.set('login', 'true');
      params.set('email', email);
      if (language) params.set('lang', language);
      window.location.href = `/?${params.toString()}`;
    }
  };

  // Function to handle manual navigation to dashboard
  const handleGoToDashboard = () => {
    navigate('/dashboard?refresh=true', { replace: true });
  };

  useEffect(() => {
    async function handleAccept() {
      const token = getToken();
      const email = getEmail();
      const language = getLanguage();
      
      // Check for stored invitation data from localStorage (after login)
      const storedToken = localStorage.getItem('pendingInvitationToken');
      const storedEmail = localStorage.getItem('pendingInvitationEmail');
      const storedLanguage = localStorage.getItem('pendingInvitationLanguage') as Language;
      
      const finalToken = token || storedToken;
      const finalEmail = email || storedEmail;
      const finalLanguage = language || storedLanguage;
      
      // Set language if available from stored data
      if (finalLanguage && ['en', 'es', 'ca'].includes(finalLanguage)) {
        setLanguage(finalLanguage);
      }
      
      if (!finalToken && !finalEmail) {
        setStatus('notoken');
        return;
      }
      
      // Pre-validate invitation if we have a token
      if (finalToken) {
        
        try {
          // Check if the invitation exists and is valid (not cancelled/expired)
          const { data: invitation, error: inviteError } = await supabase
            .from('organization_invitations')
            .select('status, email, organization_id')
            .eq('token', finalToken)
            .single();
          
          
          if (inviteError || !invitation) {
            console.error('❌ Invitation not found');
            setError(t('join_org.invalid_token'));
            setStatus('error');
            return;
          }
          
          if (invitation.status !== 'PENDING') {
            console.error('❌ Invitation not pending, status:', invitation.status);
            if (invitation.status === 'CANCELLED') {
              setError(t('join_org.invitation_cancelled'));
            } else if (invitation.status === 'EXPIRED') {
              setError(t('join_org.invitation_expired'));
            } else if (invitation.status === 'ACCEPTED') {
              setError(t('join_org.invitation_already_used'));
            } else {
              setError(t('join_org.invalid_token'));
            }
            setStatus('error');
            return;
          }
          
        } catch (e) {
          console.error('Error validating invitation:', e);
          setError(t('join_org.network_error'));
          setStatus('error');
          return;
        }
      }
      
      setStatus('loading');
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setStatus('notloggedin');
        return;
      }

      // Clear stored invitation data since user is now logged in
      localStorage.removeItem('pendingInvitationToken');
      localStorage.removeItem('pendingInvitationEmail');
      localStorage.removeItem('pendingInvitationLanguage');

      try {
        if (finalToken) {
          // Handle token-based invitation (new users)
          const { data: { session } } = await supabase.auth.getSession();
          const res = await fetch(`${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL || 'https://<your-project-ref>.functions.supabase.co'}/acceptInvitation`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${session?.access_token || ''}`,
            },
            body: JSON.stringify({ token: finalToken, userId: user.id }),
          });
          
          if (!res.ok) {
            const err = await res.json();
            console.error('🚨 acceptInvitation failed:', err);
            
            // If token is invalid, check if user is already a member of an organization
            if (err.error && (err.error.includes('invalid') || err.error.includes('expired') || err.error.includes('invàlid'))) {
              
              const { data: memberData, error: memberError } = await supabase
                .from('organization_members')
                .select('organization_id, status')
                .eq('user_id', user.id)
                .eq('status', 'ACTIVE')
                .limit(1)
                .maybeSingle();
                            
              if (!memberError && memberData) {
                setStatus('success');
                return;
              }
            }
            
            console.error('❌ Setting error status:', err.error || t('join_org.invalid_token'));
            setError(err.error || t('join_org.invalid_token'));
            setStatus('error');
            return;
          }
          
          // Get the organization ID from the accepted invitation
          const result = await res.json();
          if (result.organizationId) {
            // Update user profile with organization_id
            await supabase
              .from('user_profiles')
              .update({ organization_id: result.organizationId })
              .eq('user_id', user.id);
          }
        } else if (finalEmail && user.email === finalEmail) {
          // Handle email-based invitation (existing users)
          // First check if user is already an active member
          const { data: existingMember, error: existingError } = await supabase
            .from('organization_members')
            .select('organization_id, status')
            .eq('user_id', user.id)
            .eq('status', 'ACTIVE')
            .limit(1)
            .maybeSingle();
          
          if (!existingError && existingMember) {
            setStatus('success');
            return;
          }
          
          // Accept pending membership
          const { data: memberData, error: updateError } = await supabase
            .from('organization_members')
            .update({ status: 'ACTIVE', joined_at: new Date().toISOString() })
            .eq('user_id', user.id)
            .eq('status', 'PENDING')
            .select('organization_id')
            .single();
            
          if (updateError) {
            setError(updateError.message);
            setStatus('error');
            return;
          }
          
          // Update user profile with organization_id
          if (memberData?.organization_id) {
            await supabase
              .from('user_profiles')
              .update({ organization_id: memberData.organization_id })
              .eq('user_id', user.id);
          }
        }
        
        setStatus('success');
        
      } catch (e) {
        setError(t('join_org.network_error'));
        setStatus('error');
      }
    }
    
    handleAccept();
  }, [location.search, navigate, t, setLanguage]);

  const renderContent = () => {
    switch (status) {
      case 'notoken':
        return (
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-orange-500 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('join_org.title')}</h2>
            <p className="text-gray-600 mb-6">{t('join_org.no_token')}</p>
            <button
              onClick={handleGoToLogin}
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg hover:from-gradient-end hover:to-gradient-start transition"
            >
              {t('join_org.go_to_login')}
            </button>
          </div>
        );
        
      case 'validating':
      case 'loading':
        return (
          <div className="text-center">
            <Loader2 className="mx-auto h-12 w-12 text-blue-500 animate-spin mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('join_org.title')}</h2>
            <p className="text-gray-600">{status === 'validating' ? t('join_org.validating') : t('join_org.loading')}</p>
          </div>
        );
        
      case 'notloggedin':
        const token = getToken();
        const email = getEmail();
        const isNewUser = !!token; // Token means new user, email means existing user
        
        return (
          <div className="text-center">
            <Users className="mx-auto h-12 w-12 text-blue-500 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('join_org.title')}</h2>
            <p className="text-gray-600 mb-6">
              {isNewUser ? t('join_org.signup_required') : t('join_org.login_required')}
            </p>
            <button
              onClick={handleGoToLogin}
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg hover:from-gradient-end hover:to-gradient-start transition"
            >
              {isNewUser ? t('join_org.go_to_signup') : t('join_org.go_to_login')}
            </button>
          </div>
        );
        
      case 'success':
        return (
          <div className="text-center">
            <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('join_org.title')}</h2>
            <p className="text-gray-600 mb-6">{t('join_org.success')}</p>
            <button
              onClick={handleGoToDashboard}
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg hover:from-gradient-end hover:to-gradient-start transition"
            >
              {t('join_org.go_to_dashboard')}
            </button>
          </div>
        );
        
      case 'error':
        return (
          <div className="text-center">
            <XCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('join_org.title')}</h2>
            <p className="text-gray-600 mb-2">{t('join_org.error')}:</p>
            <p className="text-red-600 mb-6">{error}</p>
            <div className="space-x-3">
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
              >
                {t('join_org.try_again')}
              </button>
              <button
                onClick={handleGoToLogin}
                className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg hover:from-gradient-end hover:to-gradient-start transition"
              >
                {t('join_org.go_to_login')}
              </button>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
} 