import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { Users, Search, FileText } from 'lucide-react';

export default function AuditLogsPage() {
  const { t } = useLanguage();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [actionTypeFilter, setActionTypeFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  // Function to get user-friendly action name
  const getActionDisplayName = (actionType: string) => {
    const key = `audit_logs.actions.${actionType}`;
    const translated = t(key);
    // If translation key doesn't exist, return a fallback user-friendly format
    if (translated === key) {
      return actionType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
    return translated;
  };

  useEffect(() => {
    fetchAuditLogs();
    // eslint-disable-next-line
  }, []);

  async function fetchAuditLogs() {
    setLoading(true);
    setError('');
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('not_logged_in');
        setLoading(false);
        return;
      }
      // Get user profile to find organization_id
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('organization_id')
        .eq('user_id', user.id)
        .single();
      if (profileError || !profile?.organization_id) {
        setError('no_organization');
        setLoading(false);
        return;
      }
      // Fetch audit logs for the organization
      const { data, error: logsError } = await supabase
        .from('organization_audit_logs')
        .select('*')
        .eq('organization_id', profile.organization_id)
        .order('created_at', { ascending: false });
      if (logsError) throw logsError;
      // Get unique user_ids from logs
      const userIds = [...new Set((data || []).map(log => log.user_id))];
      // Fetch user profiles for those user_ids
      let userMap: Record<string, any> = {};
      if (userIds.length > 0) {
        const { data: users, error: usersError } = await supabase
          .from('user_profiles')
          .select('user_id, name, email')
          .in('user_id', userIds);
        if (usersError) throw usersError;
        userMap = Object.fromEntries((users || []).map(u => [u.user_id, u]));
      }
      // Attach user info to logs
      const logsWithUser = (data || []).map(log => ({
        ...log,
        user_profile: userMap[log.user_id] || null,
      }));
      setLogs(logsWithUser);
    } catch (e) {
      setError('fetch_error');
    } finally {
      setLoading(false);
    }
  }

  // Get unique action types and users for filters
  const actionTypes = Array.from(new Set(logs.map(l => l.action_type))).sort();
  const users = Array.from(new Set(logs.map(l => l.user_profile?.name || l.user_profile?.email || ''))).filter(Boolean).sort();

  const filteredLogs = logs.filter((log) => {
    const user = log.user_profile?.name || log.user_profile?.email || '';
    const matchesAction = !actionTypeFilter || log.action_type === actionTypeFilter;
    const matchesUser = !userFilter || user === userFilter;
    const matchesSearch =
      log.action_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getActionDisplayName(log.action_type).toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.toLowerCase().includes(searchTerm.toLowerCase());
    let matchesDate = true;
    if (startDate) {
      matchesDate = matchesDate && log.created_at && log.created_at >= startDate;
    }
    if (endDate) {
      // Add one day to endDate to make it inclusive
      const end = new Date(endDate);
      end.setDate(end.getDate() + 1);
      matchesDate = matchesDate && log.created_at && new Date(log.created_at) < end;
    }
    return matchesAction && matchesUser && matchesSearch && matchesDate;
  });

  return (
    <div>
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="h-8 w-8 text-primary" />
            {t('audit_logs.title')}
          </h1>
          <p className="mt-2 text-sm text-gray-700">{t('audit_logs.subtitle')}</p>
        </div>
      </div>
      <div className="mb-6 flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
            placeholder={t('audit_logs.search_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">{t('audit_logs.filter_action')}</label>
          <select
            className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
            value={actionTypeFilter}
            onChange={e => setActionTypeFilter(e.target.value)}
          >
            <option value="">{t('audit_logs.all_actions')}</option>
            {actionTypes.map(type => (
              <option key={type} value={type}>{getActionDisplayName(type)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">{t('audit_logs.filter_user')}</label>
          <select
            className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
            value={userFilter}
            onChange={e => setUserFilter(e.target.value)}
          >
            <option value="">{t('audit_logs.all_users')}</option>
            {users.map(user => (
              <option key={user} value={user}>{user}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">{t('audit_logs.filter_start_date')}</label>
          <input
            type="date"
            className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">{t('audit_logs.filter_end_date')}</label>
          <input
            type="date"
            className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
          />
        </div>
      </div>
      
      <div className="mb-4 flex items-center justify-end">
        <input
          type="checkbox"
          id="show-details"
          checked={showDetails}
          onChange={(e) => setShowDetails(e.target.checked)}
          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
        />
        <label htmlFor="show-details" className="ml-2 text-sm text-gray-700">
          {t('audit_logs.show_details')}
        </label>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">{t('audit_logs.loading')}</div>
        </div>
      ) : error ? (
        <div className="mb-4 rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">{t('audit_logs.' + error)}</h3>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('audit_logs.action')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('audit_logs.user')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('audit_logs.timestamp')}</th>
                {showDetails && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('audit_logs.details')}</th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={showDetails ? 4 : 3} className="px-6 py-4 text-center text-gray-400">
                    {t('audit_logs.no_logs')}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-4 whitespace-nowrap">{getActionDisplayName(log.action_type)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{log.user_profile?.name || log.user_profile?.email || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{log.created_at ? new Date(log.created_at).toLocaleString() : ''}</td>
                    {showDetails && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        <pre className="text-xs text-gray-600 bg-gray-50 rounded p-2 overflow-x-auto max-w-xs">{JSON.stringify(log.action_details, null, 2)}</pre>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
