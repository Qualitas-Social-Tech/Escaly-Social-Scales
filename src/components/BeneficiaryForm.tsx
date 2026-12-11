import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { useSubscription } from '../lib/stripe';
import {
  Lock,
  UserPlus,
  User,
  Calendar,
  Users2,
  FileText,
  AlertCircle,
  Users,
  MapPin,
  Briefcase,
  Languages,
  Info,
} from 'lucide-react';
import { getUserOrganizationContext, logOrganizationAuditEvent } from '../lib/organization';

interface BeneficiaryFormData {
  name: string;
  birth_date: string;
  gender: string;
  city?: string;
  notes: string;
  collective: string | null;
  language_spoken_at_home?: string | null;
  custom_language?: string | null;
  service?: string | null;
  additional_information?: string;
}

export function BeneficiaryForm() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { id } = useParams();
  const { subscription } = useSubscription();
  const [isLoading, setIsLoading] = useState(true);
  const [currentBeneficiaries, setCurrentBeneficiaries] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<BeneficiaryFormData>({
    name: '',
    birth_date: '',
    gender: 'not_specified',
    city: '',
    notes: '',
    collective: null,
    language_spoken_at_home: '',
    custom_language: '',
    service: '',
    additional_information: '',
  });
  const [validationErrors, setValidationErrors] = useState<{
    name?: string;
    birth_date?: string;
  }>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const birthDateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (id) {
      loadBeneficiaryData();
    } else {
      loadCurrentBeneficiariesCount();
    }
  }, [id]);

  const loadBeneficiaryData = async () => {
    try {
      setIsLoading(true);
      if (!id) return;

      const { data, error } = await supabase
        .from('beneficiaries')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (data) {
        setFormData({
          name: data.name || '',
          birth_date: data.birth_date || '',
          gender: data.gender || 'not_specified',
          city: (data as any).city || '',
          notes: data.notes || '',
          collective: data.collective || null,
          language_spoken_at_home: data.language_spoken_at_home || '',
          custom_language: data.custom_language || '',
          service: data.service || '',
          additional_information: (data as any).additional_information || '',
        });
      }
    } catch (err) {
      console.error('Error loading beneficiary data:', err);
      setError(t('beneficiaries.form.loading_error'));
    } finally {
      setIsLoading(false);
    }
  };

  const loadCurrentBeneficiariesCount = async () => {
    try {
      setIsLoading(true);
      const user = await supabase.auth.getUser();
      if (!user.data.user) throw new Error('No user authenticated');

      // Get organization context first
      const orgContext = await getUserOrganizationContext(user.data.user.id);
      
      let query = supabase
        .from('beneficiaries')
        .select('*', { count: 'exact', head: true });

      // If user is part of an organization, count organization beneficiaries
      // If user is not part of an organization, count user's own beneficiaries
      if (orgContext.organization) {
        query = query.eq('organization_id', orgContext.organization.id);
      } else {
        query = query.eq('user_id', user.data.user.id);
      }

      const { count, error } = await query;

      if (error) throw error;
      setCurrentBeneficiaries(count || 0);
    } catch (err) {
      console.error('Error loading beneficiaries count:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setValidationErrors({});

    // Validation
    const errors: { [key: string]: string } = {};
    if (!formData.name) {
      errors.name = 'beneficiaries.form.name_required';
    }
    if (!formData.birth_date) {
      errors.birth_date = 'beneficiaries.form.birth_date_required';
    } else {
      const birthDate = new Date(formData.birth_date);
      const today = new Date();
      if (birthDate > today) {
        errors.birth_date = 'beneficiaries.form.birth_date_future_error';
      }
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setIsLoading(false);
      if (errors.name) nameRef.current?.focus();
      else if (errors.birth_date) birthDateRef.current?.focus();
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user authenticated');

      // Get organization context
      const orgContext = await getUserOrganizationContext(user.id);
      
      const baseDataToSave = {
        name: formData.name,
        birth_date: formData.birth_date || null,
        gender: formData.gender || null,
        city: formData.city || null,
        notes: formData.notes || null,
        collective: formData.collective || null,
        language_spoken_at_home: formData.language_spoken_at_home || null,
        custom_language: formData.language_spoken_at_home === 'other' ? formData.custom_language : null,
        service: formData.service || null,
        additional_information: formData.additional_information || null,
        organization_id: orgContext.organization?.id || null,
      };

      let { error } = id
        ? await supabase
            .from('beneficiaries')
            .update(baseDataToSave) // For updates, don't include user_id to preserve creator
            .eq('id', id)
            .select()
            .single()
        : await supabase
            .from('beneficiaries')
            .insert({
              ...baseDataToSave,
              user_id: user.id, // For creation, set the creator as owner
            })
            .select()
            .single();

      if (error) throw error;

      // Audit log for organization users
      if (orgContext.organization) {
        await logOrganizationAuditEvent(
          orgContext.organization.id,
          user.id,
          id ? 'beneficiary_updated' : 'beneficiary_created',
          { beneficiaryId: id || undefined, data: baseDataToSave }
        );
      }

      navigate('/beneficiaries');
    } catch (error: any) {
      if (error.code === '23505' && error.message.includes('alias')) {
        setError(t('beneficiaries.form.alias_unique_error'));
      } else {
        setError(t('beneficiaries.form.save_error'));
      }
      console.error('Error saving beneficiary:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">{t('common.loading')}</div>
      </div>
    );
  }

  // Comprovar si l'usuari pot crear més beneficiaris
  const maxBeneficiaries =
    subscription?.features?.find((f: { feature: string; limit: number }) => f.feature === 'max_beneficiaries')
      ?.limit || 20;

  // Si s'ha arribat al límit de beneficiaris, mostrar missatge
  if (!id && currentBeneficiaries >= maxBeneficiaries) {
    return (
      <div className="text-center py-12">
        <div className="flex justify-center">
          <Lock className="h-12 w-12 text-yellow-500" />
        </div>
        <h3 className="mt-4 text-lg font-medium text-gray-900">
          {t('beneficiaries.form.limit_reached')}
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          {t('beneficiaries.form.limit_description').replace('{{max}}', String(maxBeneficiaries))}
        </p>
        <div className="mt-6">
          <Link
            to="/pricing"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            {t('beneficiaries.form.upgrade_plan')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white">
        <div className="px-6 py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-[#00D1B2] to-[#00B4D8] bg-clip-text text-transparent flex items-center gap-2">
              <UserPlus className="h-8 w-8 text-[#00D1B2]" />
              {id ? t('beneficiaries.form.edit_title') : t('beneficiaries.form.new_title')}
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              {id ? t('beneficiaries.form.edit_subtitle') : t('beneficiaries.form.new_subtitle')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
              <div className="relative">
                <label
                  htmlFor="name"
                  className="block text-sm font-medium leading-6 text-gray-900 flex items-center gap-1"
                >
                  <User className="h-4 w-4 text-blue-500" />
                  {t('beneficiaries.form.name')} <span className="text-red-500">*</span>
                </label>
                <div className="mt-2">
                  <input
                    type="text"
                    name="name"
                    id="name"
                    ref={nameRef}
                    value={formData.name}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }));
                      if (validationErrors.name) {
                        setValidationErrors((prev) => ({
                          ...prev,
                          name: undefined,
                        }));
                      }
                    }}
                    className={`block w-full rounded-xl border px-4 py-3 text-gray-900 shadow-sm placeholder:text-gray-400 focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm ${
                      validationErrors.name
                        ? 'border-red-500'
                        : 'border-gray-200'
                    }`}
                    placeholder={t('beneficiaries.form.name_placeholder')}
                  />
                  {validationErrors.name && (
                    <div className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {t(validationErrors.name)}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative">
                <label
                  htmlFor="birth_date"
                  className="block text-sm font-medium leading-6 text-gray-900 flex items-center gap-1"
                >
                  <Calendar className="h-4 w-4 text-orange-500" />
                  {t('beneficiaries.form.birth_date')} <span className="text-red-500">*</span>
                </label>
                <div className="mt-2">
                  <input
                    type="date"
                    name="birth_date"
                    id="birth_date"
                    ref={birthDateRef}
                    value={formData.birth_date}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        birth_date: e.target.value,
                      }));
                      if (validationErrors.birth_date) {
                        setValidationErrors((prev) => ({
                          ...prev,
                          birth_date: undefined,
                        }));
                      }
                    }}
                    className={`block w-full rounded-xl border px-4 py-3 text-gray-900 shadow-sm focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm ${
                      validationErrors.birth_date
                        ? 'border-red-500'
                        : 'border-gray-200'
                    }`}
                  />
                  {validationErrors.birth_date && (
                    <div className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {t(validationErrors.birth_date)}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative">
                <label
                  htmlFor="gender"
                  className="block text-sm font-medium leading-6 text-gray-900 flex items-center gap-1"
                >
                  <Users2 className="h-4 w-4 text-indigo-500" />
                  {t('beneficiaries.form.gender')}
                </label>
                <div className="mt-2">
                  <select
                    name="gender"
                    id="gender"
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        gender: e.target.value,
                      }))
                    }
                    className="block w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 shadow-sm focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                  >
                    <option value="not_specified">{t('beneficiaries.form.gender.not_specified')}</option>
                    <option value="male">{t('beneficiaries.form.gender.man')}</option>
                    <option value="female">{t('beneficiaries.form.gender.woman')}</option>
                    <option value="other">{t('beneficiaries.form.gender.other')}</option>
                  </select>
                </div>
              </div>

              <div className="relative">
                <label
                  htmlFor="city"
                  className="block text-sm font-medium leading-6 text-gray-900 flex items-center gap-1"
                >
                  <MapPin className="h-4 w-4 text-pink-500" />
                  {t('beneficiaries.form.city')}
                </label>
                <div className="mt-2">
                  <input
                    type="text"
                    name="city"
                    id="city"
                    value={formData.city || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        city: e.target.value,
                      }))
                    }
                    className="block w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 shadow-sm placeholder:text-gray-400 focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                    placeholder={t('beneficiaries.form.city')}
                  />
                </div>
              </div>

              <div className="relative">
                <label
                  htmlFor="collective"
                  className="block text-sm font-medium leading-6 text-gray-900 flex items-center gap-1"
                >
                  <Users className="h-4 w-4 text-purple-500" />
                  {t('beneficiaries.form.collective')}
                </label>
                <div className="mt-2">
                  <select
                    name="collective"
                    id="collective"
                    value={formData.collective || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        collective: e.target.value || null,
                      }))
                    }
                    className="block w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 shadow-sm focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                  >
                    <option value="">{t('beneficiaries.form.collective_not_specified')}</option>
                    <option value="general">{t('assessment.results.barem.general')}</option>
                    <option value="gent_gran">{t('assessment.results.barem.elderly')}</option>
                    <option value="discapacitat_intellectual">{t('assessment.results.barem.intellectual')}</option>
                    <option value="altres_collectius">{t('assessment.results.barem.others')}</option>
                  </select>
                </div>
              </div>

              <div className="relative">
                <label
                  htmlFor="service"
                  className="block text-sm font-medium leading-6 text-gray-900 flex items-center gap-1"
                >
                  <Briefcase className="h-4 w-4 text-blue-500" />
                  {t('beneficiaries.form.service')}
                </label>
                <div className="mt-2">
                  <select
                    name="service"
                    id="service"
                    value={formData.service || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        service: e.target.value || '',
                      }))
                    }
                    className="block w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 shadow-sm focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                  >
                    <option value="">{t('beneficiaries.form.service_not_specified')}</option>
                    <optgroup label={t('beneficiaries.form.service_group.intellectual')}>
                      <option value="residential_service">{t('beneficiaries.form.service.residential_service')}</option>
                      <option value="day_centre">{t('beneficiaries.form.service.day_centre')}</option>
                      <option value="home_care">{t('beneficiaries.form.service.home_care')}</option>
                      <option value="supported_employment">{t('beneficiaries.form.service.supported_employment')}</option>
                      <option value="occupational_centre">{t('beneficiaries.form.service.occupational_centre')}</option>
                      <option value="supported_living">{t('beneficiaries.form.service.supported_living')}</option>
                      <option value="independent_living">{t('beneficiaries.form.service.independent_living')}</option>
                    </optgroup>
                    <optgroup label={t('beneficiaries.form.service_group.community')}>
                      <option value="csma">{t('beneficiaries.form.service.csma')}</option>
                      <option value="cas">{t('beneficiaries.form.service.cas')}</option>
                      <option value="day_hospital">{t('beneficiaries.form.service.day_hospital')}</option>
                      <option value="act">{t('beneficiaries.form.service.act')}</option>
                      <option value="esme">{t('beneficiaries.form.service.esme')}</option>
                    </optgroup>
                    <optgroup label={t('beneficiaries.form.service_group.social')}>
                      <option value="crps">{t('beneficiaries.form.service.crps')}</option>
                      <option value="social_club">{t('beneficiaries.form.service.social_club')}</option>
                      <option value="pre_labor_service">{t('beneficiaries.form.service.pre_labor_service')}</option>
                      <option value="insertion_service">{t('beneficiaries.form.service.insertion_service')}</option>
                      <option value="supervised_home">{t('beneficiaries.form.service.supervised_home')}</option>
                      <option value="mental_health_residence">{t('beneficiaries.form.service.mental_health_residence')}</option>
                      <option value="independent_life_program">{t('beneficiaries.form.service.independent_life_program')}</option>
                    </optgroup>
                  </select>
                </div>
              </div>

              <div className="relative">
                <label
                  htmlFor="language_spoken_at_home"
                  className="block text-sm font-medium leading-6 text-gray-900 flex items-center gap-1"
                >
                  <Languages className="h-4 w-4 text-green-500" />
                  {t('beneficiaries.form.language_spoken_at_home')}
                </label>
                <div className="mt-2">
                  <select
                    name="language_spoken_at_home"
                    id="language_spoken_at_home"
                    value={formData.language_spoken_at_home || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        language_spoken_at_home: e.target.value,
                        // Reset custom language when switching away from "other"
                        custom_language: e.target.value === 'other' ? prev.custom_language : null,
                      }))
                    }
                    className="block w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 shadow-sm focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                  >
                    <option value="">{t('beneficiaries.form.language_not_specified')}</option>
                    <option value="spanish">{t('beneficiaries.form.language_spanish')}</option>
                    <option value="catalan">{t('beneficiaries.form.language_catalan')}</option>
                    <option value="english">{t('beneficiaries.form.language_english')}</option>
                    <option value="japanese">{t('beneficiaries.form.language_japanese')}</option>
                    <option value="italian">{t('beneficiaries.form.language_italian')}</option>
                    <option value="portuguese">{t('beneficiaries.form.language_portuguese')}</option>
                    <option value="german">{t('beneficiaries.form.language_german')}</option>
                    <option value="french">{t('beneficiaries.form.language_french')}</option>
                    <option value="korean">{t('beneficiaries.form.language_korean')}</option>
                    <option value="mandarin">{t('beneficiaries.form.language_mandarin')}</option>
                    <option value="cantonese">{t('beneficiaries.form.language_cantonese')}</option>
                    <option value="russian">{t('beneficiaries.form.language_russian')}</option>
                    <option value="other">{t('beneficiaries.form.language_other')}</option>
                  </select>
                </div>
                {formData.language_spoken_at_home === 'other' && (
                  <div className="mt-2">
                    <input
                      type="text"
                      name="custom_language"
                      id="custom_language"
                      value={formData.custom_language || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          custom_language: e.target.value,
                        }))
                      }
                      placeholder={t('beneficiaries.form.language_custom')}
                      className="block w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 shadow-sm focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="col-span-full">
              <label
                htmlFor="additional_information"
                className="block text-sm font-medium leading-6 text-gray-900 flex items-center gap-1"
              >
                <Info className="h-4 w-4 text-cyan-500" />
                {t('beneficiaries.form.additional_information')}
              </label>
              <div className="mt-2">
                <textarea
                  name="additional_information"
                  id="additional_information"
                  rows={3}
                  value={formData.additional_information}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, additional_information: e.target.value }))
                  }
                  className="block w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 shadow-sm placeholder:text-gray-400 focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                  placeholder={t('beneficiaries.form.additional_information_placeholder')}
                ></textarea>
              </div>
            </div>

            <div className="col-span-full">
              <label
                htmlFor="notes"
                className="block text-sm font-medium leading-6 text-gray-900 flex items-center gap-1"
              >
                <FileText className="h-4 w-4 text-teal-500" />
                {t('beneficiaries.form.notes')}
              </label>
              <div className="mt-2">
                <textarea
                  name="notes"
                  id="notes"
                  rows={4}
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="block w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 shadow-sm placeholder:text-gray-400 focus:ring-2 focus:ring-[#00D1B2] focus:border-transparent transition duration-200 sm:text-sm"
                  placeholder={t('beneficiaries.form.notes_placeholder')}
                ></textarea>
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

            <div className="mt-6 flex items-center justify-end gap-x-6">
              <button
                type="button"
                onClick={() => navigate('/beneficiaries')}
                className="text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors duration-200"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="rounded-xl bg-gradient-to-r from-[#00D1B2] to-[#00B4D8] px-6 py-3 text-sm font-medium text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#00D1B2] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? t('beneficiaries.form.saving') : t('common.save')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}