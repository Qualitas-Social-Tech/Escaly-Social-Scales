import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';
import escaly_hand from '../assets/escaly_hand.png';

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Extract the token from the URL when the component mounts
  useEffect(() => {
    async function setupSession() {
      try {
        // Check for current session first
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          setHasSession(true);
          return;
        }

        // Process URL parameters from both standard query and hash part
        const fullUrl = window.location.href;
        const hash = window.location.hash;
        const search = window.location.search;
        const hashStartIndex = hash.indexOf('?') >= 0 ? hash.indexOf('?') : hash.length;
        const hashSearchPart = hash.substring(hashStartIndex);
        
        const directParams = new URLSearchParams(search);
        const hashParams = new URLSearchParams(hashSearchPart);
        
        // Check for recovery type parameter in either location
        const directAccessToken = directParams.get('access_token');
        const hashAccessToken = hashParams.get('access_token');

        // Try to extract token from direct URL parameters
        if (directAccessToken) {
          try {
            const { error: setSessionError } = await supabase.auth.setSession({
              access_token: directAccessToken,
              refresh_token: directParams.get('refresh_token') || '',
            });
            
            if (!setSessionError) {
              setHasSession(true);
              return;
            }
          } catch (err) {
            // Continue to next method if this fails
          }
        }

        // Try to extract token from hash parameters
        if (hashAccessToken) {
          try {
            const { error: setSessionError } = await supabase.auth.setSession({
              access_token: hashAccessToken,
              refresh_token: hashParams.get('refresh_token') || '',
            });
            
            if (!setSessionError) {
              setHasSession(true);
              return;
            }
          } catch (err) {
            // Continue to next method if this fails
          }
        }

        // If we get here, try to process the entire URL as a special case
        if (!hasSession && fullUrl.includes('access_token')) {
          // This is a fallback approach for handling various URL formats
          const tokenMatch = fullUrl.match(/access_token=([^&]+)/);
          const refreshMatch = fullUrl.match(/refresh_token=([^&]+)/);
          
          if (tokenMatch && tokenMatch[1]) {
            const rawAccessToken = decodeURIComponent(tokenMatch[1]);
            const rawRefreshToken = refreshMatch && refreshMatch[1] ? decodeURIComponent(refreshMatch[1]) : '';
            
            try {
              const { error: setSessionError } = await supabase.auth.setSession({
                access_token: rawAccessToken,
                refresh_token: rawRefreshToken,
              });
              
              if (!setSessionError) {
                setHasSession(true);
                return;
              }
            } catch (err) {
              // Continue to next method if this fails
            }
          }
        }

        // Listen for auth state changes as a last resort
        const { data: authListener } = supabase.auth.onAuthStateChange((event, eventSession) => {
          if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
            setHasSession(true);
          }
          
          if (eventSession) {
            setHasSession(true);
          }
        });

        return () => {
          authListener?.subscription.unsubscribe();
        };
      } catch (err) {
        console.error('Error setting up session:', err);
      }
    }

    setupSession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (password !== confirmPassword) {
      setError(t('auth.reset_password.passwords_dont_match'));
      return;
    }

    if (password.length < 6) {
      setError(t('auth.error.weak_password'));
      return;
    }

    setIsLoading(true);

    try {
      // Update password using the current session
      const { error: updateError } = await supabase.auth.updateUser({
        password: password
      });

      if (updateError) {
        throw updateError;
      }

      setIsSuccess(true);
      
      // Sign out and redirect to login after successful password reset
      await supabase.auth.signOut();
      
      setTimeout(() => {
        navigate('/');
      }, 3000);
    } catch (err) {
      console.error('Error resetting password:', err);
      setError(t('auth.reset_password.error'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <img src={escaly_hand} alt="Escaly" className="h-24 w-24" />
        </div>
        <h2 className="text-center text-3xl font-extrabold bg-gradient-to-r from-[#00D1B2] to-[#00B4D8] bg-clip-text text-transparent">
          {t('auth.reset_password.title')}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500">
          {t('auth.reset_password.subtitle')}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-gray-100">
          {isSuccess ? (
            <div className="rounded-xl bg-green-50 p-4 border border-green-100">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    {t('auth.reset_password.success')}
                  </h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>{t('auth.reset_password.success_message')}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : !hasSession ? (
            <div className="rounded-xl bg-yellow-50 p-4 border border-yellow-100">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    {t('auth.reset_password.invalid_link')}
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <p>{t('auth.reset_password.try_again')}</p>
                    <button
                      onClick={() => navigate('/')}
                      className="mt-4 inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-yellow-700 bg-yellow-100 hover:bg-yellow-200"
                    >
                      {t('auth.reset_password.back_to_login')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[#00D1B2]" />
                    <span>{t('auth.reset_password.new_password')}</span>
                  </div>
                </label>
                <div className="mt-1">
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                    placeholder={t('auth.reset_password.new_password_placeholder')}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[#00D1B2]" />
                    <span>{t('auth.reset_password.confirm_password')}</span>
                  </div>
                </label>
                <div className="mt-1">
                  <input
                    id="confirm-password"
                    name="confirm-password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                    placeholder={t('auth.reset_password.confirm_password_placeholder')}
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 p-4 border border-red-100">
                  <div className="flex">
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        {error}
                      </h3>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-medium text-white bg-gradient-to-r from-[#00D1B2] to-[#00B4D8] hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#00D1B2] focus:ring-offset-2 disabled:opacity-50"
                >
                  {isLoading
                    ? t('auth.reset_password.updating')
                    : t('auth.reset_password.update')}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
} 