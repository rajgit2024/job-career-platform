import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { deleteJob } from '../services/jobService';
import { analyzeJob } from '../services/aiService';
import JobAnalysisResult from '../components/JobAnalysisResult';
import { useVoxelHud } from '../components/VoxelPlayerHud';

export default function JobsList() {
  const { triggerAction, hoverLabel } = useVoxelHud();
  const [jobs, setJobs] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [prevUrl, setPrevUrl] = useState(null);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Per-job state keyed by job id (same pattern as the Resumes page)
  const [analyzing, setAnalyzing] = useState({});
  const [analysisErrors, setAnalysisErrors] = useState({});

  const fetchPage = async (url) => {
    setLoading(true);
    setError('');
    try {
      const response = url ? await api.get(url) : await api.get('/jobs/');
      setJobs(response.data.results);
      setNextUrl(response.data.next);
      setPrevUrl(response.data.previous);
      setCount(response.data.count);
    } catch (err) {
      setError('Could not load jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPage();
  }, []);

  const handleDelete = async (id, e) => {
    if (!confirm('Delete this application?')) return;
    triggerAction('DELETE', e?.clientX);
    await deleteJob(id);
    fetchPage();
  };

  const handleAnalyze = async (jobId, e) => {
    triggerAction('SCAN JD', e?.clientX);
    setAnalysisErrors((prev) => ({ ...prev, [jobId]: '' }));
    setAnalyzing((prev) => ({ ...prev, [jobId]: true }));
    try {
      const res = await analyzeJob(jobId);
      // Update just this job's analysis in the list, no refetch needed
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, analysis: res.data.result } : j))
      );
    } catch (err) {
      const message = err.response?.data?.detail || 'Analysis failed. Please try again.';
      setAnalysisErrors((prev) => ({ ...prev, [jobId]: message }));
    } finally {
      setAnalyzing((prev) => ({ ...prev, [jobId]: false }));
    }
  };

  if (loading) return <div className="p-6 text-muted sm:p-8">Loading...</div>;
  if (error) return <div className="p-6 text-red-500 sm:p-8">{error}</div>;

  return (
    <div className="mx-auto max-w-4xl p-3 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-pixel text-base leading-snug text-fg sm:text-xl">
          All Applications ({count})
        </h1>
        <Link
          to="/jobs/new"
          onMouseEnter={(e) => hoverLabel('NEW JOB', e.clientX)}
          onClick={(e) => triggerAction('ADD JOB', e.clientX)}
          className="voxel-btn shrink-0 whitespace-nowrap bg-[var(--voxel-grass)] px-4 py-2 text-sm font-semibold text-white"
        >
          + Add Job
        </Link>
      </div>

      <div className="voxel-panel mb-4 divide-y divide-line">
        {jobs.map((job) => (
          <div key={job.id} className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium text-fg">{job.position}</p>
                <p className="text-sm text-muted">
                  {job.company} · {job.status}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm sm:shrink-0">
                <button
                  onClick={(e) => handleAnalyze(job.id, e)}
                  disabled={analyzing[job.id] || !job.description.trim()}
                  title={!job.description.trim() ? 'Add a job description first' : ''}
                  className="voxel-btn bg-indigo-600 px-2.5 py-1 text-white disabled:opacity-40"
                >
                  {analyzing[job.id]
                    ? 'Analyzing...'
                    : job.analysis ? 'Re-analyze JD' : 'Analyze JD'}
                </button>
                <Link
                  to={`/jobs/${job.id}/edit`}
                  className="voxel-btn bg-surface-2 px-2.5 py-1 text-fg"
                >
                  Edit
                </Link>
                <Link
                  to={`/jobs/${job.id}/match`}
                  className="voxel-btn bg-[var(--voxel-grass)] px-2.5 py-1 text-white"
                >
                  Match
                </Link>
                <button
                  onClick={(e) => handleDelete(job.id, e)}
                  className="voxel-btn bg-red-600 px-2.5 py-1 text-white"
                >
                  Delete
                </button>
              </div>
            </div>

            {analysisErrors[job.id] && (
              <p className="mt-2 text-sm text-red-500">{analysisErrors[job.id]}</p>
            )}

            {job.analysis && <JobAnalysisResult result={job.analysis} />}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          disabled={!prevUrl}
          onClick={() => fetchPage(prevUrl)}
          className="voxel-btn bg-surface-2 px-3 py-1.5 text-sm text-fg disabled:opacity-40"
        >
          ← Previous
        </button>
        <button
          disabled={!nextUrl}
          onClick={() => fetchPage(nextUrl)}
          className="voxel-btn bg-surface-2 px-3 py-1.5 text-sm text-fg disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
