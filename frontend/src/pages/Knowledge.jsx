import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getIndexStatus, reindex, searchKnowledge } from '../services/ragService';

export default function Knowledge() {
  const [status, setStatus] = useState(null);
  const [indexing, setIndexing] = useState(false);
  const [indexMsg, setIndexMsg] = useState('');
  const [indexError, setIndexError] = useState('');

  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null); // null = not searched yet
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    getIndexStatus()
      .then((res) => setStatus(res.data))
      .catch(() => {});
  }, []);

  const handleIndex = async () => {
    setIndexError('');
    setIndexMsg('');
    setIndexing(true);
    try {
      const res = await reindex();
      const { indexed, unchanged, skipped_no_text, documents, chunks } = res.data;
      setStatus({ documents, chunks });
      setIndexMsg(
        `${indexed} new or updated, ${unchanged} unchanged, ${skipped_no_text} skipped (not enough text).`
      );
    } catch (err) {
      setIndexError(err.response?.data?.detail || 'Indexing failed. Please try again.');
    } finally {
      setIndexing(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearchError('');
    setSearching(true);
    try {
      const res = await searchKnowledge(query.trim());
      setResults(res.data.results);
    } catch (err) {
      setSearchError(err.response?.data?.detail || 'Search failed. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <Link to="/dashboard" className="text-sm text-blue-600">← Dashboard</Link>
      <h1 className="text-2xl font-bold mt-2 mb-6">Career Knowledge Base</h1>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <p className="text-sm text-gray-600 mb-3">
          {status
            ? `${status.documents} documents, ${status.chunks} searchable chunks.`
            : 'Loading status...'}
        </p>
        <button
          onClick={handleIndex}
          disabled={indexing}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {indexing ? 'Indexing... (this can take a while)' : 'Build / update index'}
        </button>
        {indexMsg && <p className="text-sm text-green-700 mt-3">{indexMsg}</p>}
        {indexError && <p className="text-sm text-red-600 mt-3">{indexError}</p>}
      </div>

      <form onSubmit={handleSearch} className="flex gap-3 mb-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. experience building backend APIs"
          className="flex-1 border rounded px-3 py-2"
          minLength={3}
          maxLength={500}
          required
        />
        <button
          type="submit"
          disabled={searching}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>
      {searchError && <p className="text-red-600 text-sm mb-3">{searchError}</p>}

      {results && results.length === 0 && (
        <p className="text-gray-500 mt-4">
          Nothing found. Build the index first, or add resumes and job descriptions.
        </p>
      )}

      <div className="mt-4 space-y-3">
        {results?.map((r) => (
          <div key={r.chunk_id} className="bg-white rounded-lg shadow p-4">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm font-medium">
                {r.title}{' '}
                <span className="text-xs text-gray-400">
                  ({r.source_type === 'resume' ? 'resume' : 'job'})
                </span>
              </p>
              <span className="text-xs px-2 py-1 rounded bg-indigo-100 text-indigo-800">
                {Math.max(0, Math.round(r.similarity * 100))}% similar
              </span>
            </div>
            <p className="text-sm text-gray-700 line-clamp-4">{r.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}