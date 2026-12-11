import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { ArrowUpIcon as ArrowPathIcon } from 'lucide-react';

export function PreflightTest() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<any>(null);
  const [testType, setTestType] = useState<'edge' | 'supabase' | 'test-cors'>(
    'test-cors'
  );

  const testEdgeFunction = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const { data, error: functionError } = await supabase.functions.invoke(
        'test-preflight'
      );

      if (functionError) {
        throw functionError;
      }

      setResponse(data);
    } catch (err) {
      console.error('Error testing preflight:', err);
      const message = typeof err === 'object' && err !== null && 'message' in err
        ? (err as any).message
        : String(err);
      setError(`Error en Edge Function: ${message || 'Error desconegut'}`);
    } finally {
      setLoading(false);
    }
  };

  const testSupabaseQuery = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const { data, error: queryError } = await supabase
        .from('preflight_test')
        .select('*');

      if (queryError) {
        throw queryError;
      }

      setResponse(data);
    } catch (err) {
      console.error('Error testing Supabase query:', err);
      const message = typeof err === 'object' && err !== null && 'message' in err
        ? (err as any).message
        : String(err);
      setError(`Error en Supabase query: ${message || 'Error desconegut'}`);
    } finally {
      setLoading(false);
    }
  };

  const testCors = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const { data, error: functionError } = await supabase.functions.invoke(
        'test-cors'
      );

      if (functionError) {
        throw functionError;
      }

      setResponse(data);
    } catch (err) {
      console.error('Error testing CORS:', err);
      const message = typeof err === 'object' && err !== null && 'message' in err
        ? (err as any).message
        : String(err);
      setError(`Error en test CORS: ${message || 'Error desconegut'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTest = () => {
    if (testType === 'edge') {
      testEdgeFunction();
    } else if (testType === 'test-cors') {
      testCors();
    } else {
      testSupabaseQuery();
    }
  };

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      <div className="px-4 py-5 sm:px-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          Test de CORS Preflight
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-gray-500">
          Prova la configuració CORS amb Edge Functions i Supabase
        </p>
      </div>
      <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
        <div className="flex items-center gap-4">
          <select
            value={testType}
            onChange={(e) =>
              setTestType(e.target.value as 'edge' | 'supabase' | 'test-cors')
            }
            className="mt-1 block w-48 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="test-cors">Test CORS</option>
            <option value="edge">Edge Function</option>
            <option value="supabase">Supabase Query</option>
          </select>

          <button
            onClick={handleTest}
            disabled={loading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading && <ArrowPathIcon className="animate-spin h-5 w-5 mr-2" />}
            {loading ? 'Provant...' : 'Provar CORS'}
          </button>
        </div>

        {response && (
          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-900">Resposta:</h4>
            <pre className="mt-1 text-sm text-gray-500 bg-gray-50 p-4 rounded-md overflow-auto max-h-96">
              {JSON.stringify(response, null, 2)}
            </pre>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-md bg-red-50 p-4 overflow-auto max-h-96">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Error: {error}
                </h3>
                <pre className="mt-2 text-sm text-red-700">
                  {JSON.stringify(error, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
