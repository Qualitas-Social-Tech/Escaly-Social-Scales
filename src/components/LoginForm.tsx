import React, { useState, useEffect } from 'react';
import { signInWithEmail, signUpWithEmail } from '../lib/auth';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { useLanguage } from '../lib/i18n/LanguageContext';
import escaly_hand from '../assets/escaly_hand.png';
import { ForgotPasswordForm } from './ForgotPasswordForm';

interface LoginFormProps {
  onLogin: () => void;
  initialMode?: 'login' | 'signup';
}

// Error type for auth errors
interface AuthError {
  name?: string;
  code?: string;
  message?: string;
}

export function LoginForm({ onLogin, initialMode = 'login' }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const { t } = useLanguage();

  // Check for email parameter from invitation link
  const [isInvitationSignup, setIsInvitationSignup] = useState(false);
  const [wasAutoSwitchedToLogin, setWasAutoSwitchedToLogin] = useState(false);

  useEffect(() => {
    // Check for email parameter in URL (from invitation links)
    // Since we're using HashRouter, parameters might be in the hash or search
    const urlParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
    
    const emailParam = urlParams.get('email') || hashParams.get('email');
    const tokenParam = urlParams.get('token') || hashParams.get('token');
    
    
    if (emailParam && tokenParam) {
      // This is a token-based invitation - set email and invitation state
      setEmail(emailParam);
      setIsInvitationSignup(true);
    }
  }, [initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    if (isSignUp && password !== confirmPassword) {
      setError(t('auth.signup.error.passwords_dont_match'));
      setIsLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        // Sign up
        const { user } = await signUpWithEmail(email, password);
        if (!user) {
          setError(t('auth.error.generic'));
          return;
        }

        // Sign in after signup
        await signInWithEmail(email, password);
        onLogin();
      } else {
        try {
          await signInWithEmail(email, password);
          onLogin();
        } catch (err) {
          const authError = err as AuthError;
          if (
            authError.name === 'AuthWeakPasswordError' ||
            authError.code === 'weak_password'
          ) {
            setError(t('auth.error.weak_password'));
          } else {
            setError(t('auth.error.credentials'));
          }
          return;
        }
      }
    } catch (err) {
      console.error('Authentication error:', err);
      const authError = err as AuthError;
      if (
        authError.name === 'AuthWeakPasswordError' ||
        authError.code === 'weak_password'
      ) {
        setError(t('auth.error.weak_password'));
      } else if (authError.message?.includes('already registered')) {

        // Special case: if this is a token-based invitation signup and user already exists,
        // switch to login mode automatically
        if (isInvitationSignup && isSignUp) {
          setIsSignUp(false);
          setWasAutoSwitchedToLogin(true);
          // Don't set error here - let the blue invitation message handle the messaging
          return;
        }
        setError(t('auth.error.email_exists'));
      } else {
        setError(t('auth.error.generic'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Add effect to clear password mismatch error as soon as passwords match
  useEffect(() => {
    if (
      isSignUp &&
      error === t('auth.signup.error.passwords_dont_match') &&
      password === confirmPassword
    ) {
      setError(null);
    }
  }, [password, confirmPassword, isSignUp, error, t]);

  if (showForgotPassword) {
    return <ForgotPasswordForm onBackToLogin={() => setShowForgotPassword(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <img src={escaly_hand} alt="Escaly" className="h-24 w-24" />
        </div>
        <h2 className="text-center text-3xl font-extrabold bg-gradient-to-r from-[#00D1B2] to-[#00B4D8] bg-clip-text text-transparent">
          {isSignUp ? t('auth.signup') : t('auth.login')}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500">
          {t('auth.subtitle')}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-gray-100">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#00D1B2]" />
                  <span>{t('auth.email')}</span>
                </div>
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isInvitationSignup}
                  className={`appearance-none block w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm ${
                    isInvitationSignup ? 'bg-gray-50 text-gray-700' : ''
                  }`}
                  placeholder={t('auth.email_placeholder')}
                />
                {isInvitationSignup && (
                  <p className="mt-1 text-xs text-gray-500">
                    {t('auth.invitation_email_locked')}
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[#00D1B2]" />
                    <span>{t('auth.password')}</span>
                  </div>
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-sm text-[#00D1B2] hover:text-[#00B4D8] transition-colors duration-200"
                  >
                    {t('auth.forgot_password')}
                  </button>
                )}
              </div>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                  placeholder={t('auth.password_placeholder')}
                />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[#00D1B2]" />
                    <span>{t('auth.signup.confirm_password')}</span>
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
                    placeholder={t('auth.signup.confirm_password_placeholder')}
                  />
                </div>
              </div>
            )}

            {isSignUp && password && confirmPassword && password === confirmPassword && (
              <div className="rounded-xl bg-green-50 p-4 border border-green-100 mb-2">
                <div className="flex">
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-green-800">
                      {t('auth.signup.success.passwords_match')}
                    </h3>
                  </div>
                </div>
              </div>
            )}

            {error && !(isInvitationSignup && !isSignUp) && (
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

            {/* Show info message when invitation user was auto-switched to login mode due to existing account */}
            {isInvitationSignup && !isSignUp && wasAutoSwitchedToLogin && (
              <div className="rounded-xl bg-blue-50 p-4 border border-blue-100">
                <div className="flex">
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800">
                      {t('auth.invitation_account_exists')}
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
                  ? isSignUp
                    ? t('auth.creating_account')
                    : t('auth.signing_in')
                  : isSignUp
                  ? t('auth.create_account')
                  : t('auth.sign_in')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setWasAutoSwitchedToLogin(false);
                  // Only clear email if it's not from an invitation
                  if (!isInvitationSignup) {
                    setEmail('');
                  }
                  // For invitation users, re-check URL parameters to maintain invitation state
                  if (isInvitationSignup) {
                    const urlParams = new URLSearchParams(window.location.search);
                    const hashParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
                    const emailParam = urlParams.get('email') || hashParams.get('email');
                    const tokenParam = urlParams.get('token') || hashParams.get('token');
                    
                    if (emailParam && tokenParam) {
                      setEmail(emailParam);
                      setIsInvitationSignup(true);
                    }
                  }
                  setPassword('');
                  setConfirmPassword('');
                  setError(null);
                }}
                className="text-sm text-[#00D1B2] hover:text-[#00B4D8] transition-colors duration-200"
              >
                {isSignUp ? t('auth.have_account') : t('auth.no_account')}
              </button>
              <button
                type="button"
                onClick={() => (window.location.href = '/')}
                className="block w-full mt-2 text-sm text-gray-500 hover:text-gray-700 transition-colors duration-200"
              >
                {t('auth.return_to_landing')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
