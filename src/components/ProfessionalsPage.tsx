import { useEffect, useState } from 'react';
import ProfessionalsTab from './ProfessionalsTab';
import { getUserOrganizationContext } from '../lib/organization';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';

export default function ProfessionalsPage() {
  const { t } = useLanguage();
  const [orgContext, setOrgContext] = useState<{ role: string, organization: any, member: any } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrgContext() {
      const user = await supabase.auth.getUser();
      if (user.data.user) {
        const context = await getUserOrganizationContext(user.data.user.id);
        setOrgContext(context);
      }
      setLoading(false);
    }
    fetchOrgContext();
  }, []);

  if (loading) {
    return <div>{t('professionals.loading')}</div>;
  }

  if (!orgContext || !orgContext.organization) {
    return <div>{t('professionals.no_organization')}</div>;
  }

  return (
    <ProfessionalsTab
      organizationId={orgContext.organization.id}
      isAdmin={orgContext.role === 'ORGANIZATION_ADMIN'}
    />
  );
} 