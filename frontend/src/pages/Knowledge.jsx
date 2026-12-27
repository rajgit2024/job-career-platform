import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getIndexStatus, reindex, searchKnowledge } from '../services/ragService';
import { useVoxelHud } from '../components/VoxelPlayerHud';

export default function Knowledge() {
  const { triggerAction, hoverLabel } = useVoxelHud();
  const [status, setStatus] = useState(null);
  const [indexing, setIndexing] = useState(false);
  const [indexMsg, setIndexMsg] = useState('');
  const [indexError, setIndexError] = useState('');

  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    getIndexStatus()
      .then((res) => setStatus(res.data))
      .catch(() => {});
  }, []);

  const handleIndex = async (e) => {
    triggerAction('MINE', e?.clientX);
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
    triggerAction('FIND');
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
    <div className="mx-auto max-w-2xl p-3 sm:p-8">
      <Link to="/dashboard" className="text-sm font-medium text-brand hover:underline">← Dashboard</Link>
      <h1 className="font-pixel mt-2 mb-6 text-base leading-snug text-fg sm:text-xl">
        Career Knowledge Base
      </h1>

      <div className="voxel-panel mb-6 p-4">
        <p className="mb-3 font-mono text-sm text-muted">
          {status
            ? `${status.documents} documents, ${status.chunks} searchable chunks.`
            : 'Loading status...'}
        </p>
        <button
          onClick={handleIndex}
          onMouseEnter={(e) => hoverLabel('INDEX', e.clientX)}
          disabled={indexing}
          className="voxel-btn w-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto"
        >
          {indexing ? 'Indexing... (this can take a while)' : 'Build / update index'}
        </button>
        {indexMsg && <p className="mt-3 text-sm text-emerald-500">{indexMsg}</p>}
        {indexError && <p className="mt-3 text-sm text-red-500">{indexError}</p>}
      </div>

      <form onSubmit={handleSearch} className="mb-2 flex flex-col gap-2 sm:flex-row sm:gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. experience building backend APIs"
          className="voxel-input min-w-0 flex-1 px-3 py-2 text-sm"
          minLength={3}
          maxLength={500}
          required
        />
        <button
          type="submit"
          disabled={searching}
          className="voxel-btn shrink-0 bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>
      {searchError && <p className="mb-3 text-sm text-red-500">{searchError}</p>}

      {results && results.length === 0 && (
        <p className="mt-4 text-muted">
          Nothing found. Build the index first, or add resumes and job descriptions.
        </p>
      )}

      <div className="mt-4 space-y-3">
        {results?.map((r) => (
          <div key={r.chunk_id} className="voxel-panel p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-fg">
                {r.title}{' '}
                <span className="text-xs text-muted">
                  ({r.source_type === 'resume' ? 'resume' : 'job'})
                </span>
              </p>
              <span className="voxel-panel-subtle shrink-0 px-2 py-0.5 font-mono text-xs text-fg">
                {Math.max(0, Math.round(r.similarity * 100))}% similar
              </span>
            </div>
            <p className="line-clamp-4 text-sm text-muted">{r.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
