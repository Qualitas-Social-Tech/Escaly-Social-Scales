import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Search, Users, Trash2, Pencil, FilePlus } from 'lucide-react';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { supabase } from '../lib/supabase';
import { useSubscription } from '../lib/stripe';
import { getUserOrganizationContext, logOrganizationAuditEvent } from '../lib/organization';

interface Beneficiary {
  id: string;
  name: string;
  birth_date: string;
  gender: string;
  city?: string;
  notes: string;
  collective: string;
}

export function BeneficiaryList() {
  const { t } = useLanguage();
  const { subscription } = useSubscription();
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load beneficiaries if user has an active subscription or past_due with grace period access
    const hasGracePeriodAccess = subscription && 
      subscription.status === 'past_due' && 
      new Date(subscription.current_period_end) > new Date();
      
    if (subscription && (subscription.status === 'active' || hasGracePeriodAccess)) {
      loadBeneficiaries();
    } else if (subscription && subscription.status === 'past_due' && !hasGracePeriodAccess) {
      // Past due without grace period - stop loading but don't load data
      setIsLoading(false);
    } else if (subscription && !['active', 'incomplete', 'past_due'].includes(subscription.status)) {
      // Other inactive statuses - stop loading
      setIsLoading(false);
    }
    // If subscription is null, keep loading (it's still being fetched)
  }, [subscription]);

  const loadBeneficiaries = async () => {
    try {
      const user = await supabase.auth.getUser();
      if (!user.data.user) return;

      // Get organization context first
      const orgContext = await getUserOrganizationContext(user.data.user.id);
      
      let query = supabase
        .from('beneficiaries')
        .select('*')
        .order('name', { ascending: true });

      // If user is part of an organization, filter by organization_id
      // If user is not part of an organization, filter by user_id (for individual users)
      if (orgContext.organization) {
        query = query.eq('organization_id', orgContext.organization.id);
      } else {
        query = query.eq('user_id', user.data.user.id);
      }

      const { data, error } = await query;

      if (error) throw error;
      setBeneficiaries(
        (data || []).map((b: any) => ({
          ...b,
          birth_date: b.birth_date ?? '',
          gender: b.gender ?? '',
          city: b.city ?? '',
          notes: b.notes ?? '',
          collective: b.collective ?? '',
        }))
      );
    } catch (err) {
      console.error('Error loading beneficiaries:', err);
      setError(t('beneficiaries.loading_error'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setError(null);

      // First check if there are any assessments
      const { count } = await supabase
        .from('assessments')
        .select('*', { count: 'exact', head: true })
        .eq('beneficiary_id', id);

      if (count && count > 0) {
        setError(t('beneficiaries.delete_error_associated_assessments'));
        setShowDeleteConfirm(null);
        return;
      }

      // Get beneficiary information before deletion for audit logging
      const beneficiaryToDelete = beneficiaries.find(b => b.id === id);

      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase
        .from('beneficiaries')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Audit log for organization users
      if (user) {
        const orgContext = await getUserOrganizationContext(user.id);
        if (orgContext.organization) {
          await logOrganizationAuditEvent(
            orgContext.organization.id,
            user.id,
            'beneficiary_removed',
            { 
              beneficiaryId: id,
              beneficiaryAlias: beneficiaryToDelete?.name || null
            }
          );
        }
      }

      setBeneficiaries(beneficiaries.filter((b) => b.id !== id));
      setShowDeleteConfirm(null);
    } catch (err) {
      console.error('Error deleting beneficiary:', err);
      setError(t('beneficiaries.delete_error'));
    }
  };

  const filteredBeneficiaries = beneficiaries.filter((beneficiary) =>
    beneficiary.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">{t('beneficiaries.loading')}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="h-8 w-8 text-primary" />
            {t('beneficiaries.title')}
          </h1>
          <p className="mt-2 text-sm text-gray-700">
            {t('beneficiaries.subtitle')}
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/beneficiaries/new"
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5`}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            {t('beneficiaries.new')}
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">{t(error)}</h3>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
            placeholder={t('beneficiaries.search_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {filteredBeneficiaries.map((beneficiary) => (
            <li key={beneficiary.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/beneficiaries/${beneficiary.id}`}
                      className="text-sm font-medium text-primary hover:text-primary-dark"
                    >
                      {beneficiary.name}
                    </Link>
                    <div className="mt-2 flex">
                      <div className="flex items-center text-sm text-gray-500">
                        <span>
                          {t('beneficiaries.age')}: {Math.floor(
                            (new Date().getTime() -
                              new Date(beneficiary.birth_date).getTime()) /
                              (365.25 * 24 * 60 * 60 * 1000)
                          )} {t('beneficiaries.years')}
                        </span>
                        <span className="mx-2">•</span>
                        <span className="capitalize">
                          {t('beneficiaries.form.gender')}: {beneficiary.gender === 'male' && t('beneficiaries.form.gender.man')}
                          {beneficiary.gender === 'female' && t('beneficiaries.form.gender.woman')}
                          {beneficiary.gender === 'other' && t('beneficiaries.form.gender.other')}
                          {beneficiary.gender === 'not_specified' && t('beneficiaries.form.gender.not_specified')}
                        </span>
                        {beneficiary.collective && (
                          <>
                            <span className="mx-2">•</span>
                            <span>
                              {t('beneficiaries.collective')}: {t(`assessment.results.barem.${beneficiary.collective === 'general' ? 'general' : 
                                beneficiary.collective === 'gent_gran' ? 'elderly_short' :
                                beneficiary.collective === 'discapacitat_intellectual' ? 'intellectual_short' :
                                beneficiary.collective === 'altres_collectius' ? 'others_short' : 'general'}`)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/beneficiaries/${beneficiary.id}/assessments/new`}
                      className="inline-flex items-center p-2 border border-transparent rounded-full text-gray-400 hover:bg-gray-100 hover:text-primary"
                      title={t('beneficiaries.new_assessment')}
                    >
                      <FilePlus className="h-5 w-5" />
                    </Link>
                    <Link
                      to={`/beneficiaries/${beneficiary.id}/edit`}
                      className="inline-flex items-center p-2 border border-transparent rounded-full text-gray-400 hover:bg-gray-100 hover:text-primary"
                    >
                      <Pencil className="h-5 w-5" />
                    </Link>
                    {showDeleteConfirm === beneficiary.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDelete(beneficiary.id)}
                          className="text-sm text-red-600 hover:text-red-700"
                        >
                          {t('common.confirm')}
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(null)}
                          className="text-sm text-gray-500 hover:text-primary"
                        >
                          {t('common.cancel')}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowDeleteConfirm(beneficiary.id)}
                        className="inline-flex items-center p-2 border border-transparent rounded-full text-gray-400 hover:bg-gray-100 hover:text-primary"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
          {filteredBeneficiaries.length === 0 && (
            <li className="px-4 py-8 text-center text-gray-500">
              {t('beneficiaries.no_results')}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
