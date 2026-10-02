import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJob } from '../services/jobService';
import { getResumes } from '../services/resumeService';
import { matchResumeToJob, getJobMatches } from '../services/aiService';
import MatchResult from '../components/MatchResult';

export default function JobMatch() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [matches, setMatches] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comparing, setComparing] = useState(false);
  const [matchError, setMatchError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [jobRes, resumeRes, matchRes] = await Promise.all([
          getJob(id),
          getResumes(),
          getJobMatches(id),
        ]);
        setJob(jobRes.data);
        const list = resumeRes.data.results ?? resumeRes.data;
        setResumes(list);
        setMatches(matchRes.data);
        if (list.length > 0) setResumeId(String(list[0].id));
      } catch {
        setError('Could not load this page.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleCompare = async () => {
    setMatchError('');
    setComparing(true);
    try {
      const res = await matchResumeToJob(Number(resumeId), Number(id));
      setMatches((prev) => [res.data, ...prev.filter((m) => m.id !== res.data.id)]);
    } catch (err) {
      setMatchError(err.response?.data?.detail || 'Comparison failed. Please try again.');
    } finally {
      setComparing(false);
    }
  };

  if (loading) return <div className="p-8 text-gray-500">Loading...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;

  const current = matches.find((m) => String(m.resume) === resumeId);

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <Link to="/jobs" className="text-sm text-blue-600">← Back to jobs</Link>
      <h1 className="text-2xl font-bold mt-2 mb-1">Match: {job.position}</h1>
      <p className="text-gray-500 mb-6">{job.company}</p>

      {resumes.length === 0 ? (
        <p className="text-gray-600">
          Upload and analyze a resume first on the{' '}
          <Link to="/resumes" className="text-blue-600 underline">Resumes page</Link>.
        </p>
      ) : (
        <div className="flex gap-3 items-center">
          <select
            value={resumeId}
            onChange={(e) => setResumeId(e.target.value)}
            className="border rounded px-3 py-2 flex-1"
          >
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>{r.original_filename}</option>
            ))}
          </select>
          <button
            onClick={handleCompare}
            disabled={comparing}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {comparing ? 'Comparing...' : current ? 'Re-compare' : 'Compare'}
          </button>
        </div>
      )}

      {matchError && <p className="text-red-600 text-sm mt-3">{matchError}</p>}
      {current && <MatchResult match={current} />}
    </div>
  );
}