import React, { useState, useEffect } from 'react';
import { X, User, Briefcase, Building, MapPin, Mail, Phone } from 'lucide-react';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { supabase } from '../lib/supabase';
import { getUserOrganizationContext } from '../lib/organization';
import type { UserProfile } from '../lib/supabase';

interface PersonalInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProfileUpdated?: () => void;
}

interface PersonalInfo {
  name: string;
  role: string;
  agency: string;
  address: string;
  email: string;
  phone: string;
}

export function PersonalInfoModal({ isOpen, onClose, onProfileUpdated }: PersonalInfoModalProps) {
  const { t } = useLanguage();
  const [form, setForm] = useState<PersonalInfo>({
    name: '',
    role: '',
    agency: '',
    address: '',
    email: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isOrganizationMember, setIsOrganizationMember] = useState(false);
  const [organizationName, setOrganizationName] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSuccess('');
      setError('');
      setLoading(false);
      // Load existing info if available
      (async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        
        // Get organization context
        const orgContext = await getUserOrganizationContext(user.id);
        const isOrgMember = orgContext.role !== 'INDEPENDENT';
        setIsOrganizationMember(isOrgMember);
        setOrganizationName(orgContext.organization?.name || '');

        const { data } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();
        if (data) {
          const profile = data as UserProfile;
          setForm({
            name: profile.name || '',
            role: profile.role || '',
            agency: isOrgMember ? (orgContext.organization?.name || '') : (profile.agency || ''),
            address: profile.address || '',
            email: profile.email || '',
            phone: profile.phone || '',
          });
        } else if (isOrgMember) {
          // If no profile exists but user is organization member, pre-fill agency
          setForm(prev => ({
            ...prev,
            agency: orgContext.organization?.name || ''
          }));
        }
      })();
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Don't allow changing agency field for organization members
    if (e.target.name === 'agency' && isOrganizationMember) {
      return;
    }
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user');
      const { data: existing } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();
      
      const profileData = {
        ...form,
      };
      
      if (existing) {
        // Update
        const { error } = await supabase
          .from('user_profiles')
          .update(profileData)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        // Insert
        const { error } = await supabase
          .from('user_profiles')
          .insert({ user_id: user.id, ...profileData });
        if (error) throw error;
      }
      setSuccess(t('profile.personal_info_modal.success'));
      
      // Notify parent component that profile was updated
      if (onProfileUpdated) {
        onProfileUpdated();
      }
      
      // Refresh professionals table if it exists (for organization members)
      if ((window as any).refreshProfessionals) {
        (window as any).refreshProfessionals();
      }
    } catch (err: any) {
      setError(t('profile.personal_info_modal.error'));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>
        <h2 className="text-xl font-semibold mb-4">
          {t('profile.personal_info_modal.title')}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <User className="h-4 w-4 text-blue-500" />
              {t('profile.personal_info_modal.name')}
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
              placeholder={t('profile.personal_info_modal.name_placeholder')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Briefcase className="h-4 w-4 text-indigo-500" />
              {t('profile.personal_info_modal.role')}
            </label>
            <input
              type="text"
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
              placeholder={t('profile.personal_info_modal.role_placeholder')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Building className="h-4 w-4 text-purple-500" />
              {t('profile.personal_info_modal.agency')}
            </label>
            <input
              type="text"
              name="agency"
              value={form.agency}
              onChange={handleChange}
              disabled={isOrganizationMember}
              className={`w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary ${
                isOrganizationMember 
                  ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                  : ''
              }`}
              placeholder={t('profile.personal_info_modal.agency_placeholder')}
            />
            {isOrganizationMember && (
              <p className="mt-1 text-xs text-gray-500">
                {t('profile.personal_info_modal.agency_auto_filled')}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <MapPin className="h-4 w-4 text-pink-500" />
              {t('profile.personal_info_modal.address')}
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
              placeholder={t('profile.personal_info_modal.address_placeholder')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Mail className="h-4 w-4 text-green-500" />
              {t('profile.personal_info_modal.email')}
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
              placeholder={t('profile.personal_info_modal.email_placeholder')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
              <Phone className="h-4 w-4 text-cyan-500" />
              {t('profile.personal_info_modal.phone')}
            </label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
              placeholder={t('profile.personal_info_modal.phone_placeholder')}
            />
          </div>
          {success && <div className="text-green-600 text-sm">{success}</div>}
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <div className="flex justify-end space-x-2 pt-4 border-t mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              disabled={loading}
            >
              {t('profile.personal_info_modal.cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm text-white bg-primary rounded-md hover:bg-primary-dark"
              disabled={loading}
            >
              {loading ? t('profile.personal_info_modal.save') + '...' : t('profile.personal_info_modal.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 