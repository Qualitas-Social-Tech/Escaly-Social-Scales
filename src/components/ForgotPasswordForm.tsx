import React, { useState } from 'react';
import { Mail, ArrowLeft, ArrowRight } from 'lucide-react';
import { resetPassword } from '../lib/auth';
import { useLanguage } from '../lib/i18n/LanguageContext';
import escaly_hand from '../assets/escaly_hand.png';

interface ForgotPasswordFormProps {
  onBackToLogin: () => void;
}

export function ForgotPasswordForm({ onBackToLogin }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await resetPassword(email);
      setIsSuccess(true);
    } catch (err) {
      console.error('Error sending reset password email:', err);
      setError(t('auth.forgot_password.error'));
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
          {t('auth.forgot_password.title')}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500">
          {t('auth.forgot_password.subtitle')}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-gray-100">
          {isSuccess ? (
            <div className="rounded-xl bg-green-50 p-4 border border-green-100">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    {t('auth.forgot_password.success')}
                  </h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>{t('auth.forgot_password.success_message')}</p>
                  </div>
                  <div className="mt-4">
                    <button
                      onClick={onBackToLogin}
                      className="inline-flex items-center gap-2 text-sm font-medium text-green-700 hover:text-green-600 transition-colors duration-200"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      {t('auth.forgot_password.back_to_login')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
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
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                    placeholder={t('auth.email_placeholder')}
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
                    ? t('auth.forgot_password.sending')
                    : t('auth.forgot_password.submit')}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={onBackToLogin}
                  className="inline-flex items-center gap-2 text-sm text-[#00D1B2] hover:text-[#00B4D8] transition-colors duration-200"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t('auth.forgot_password.back_to_login')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
} 