import { useEffect, useState } from 'react';
import { getResumes, uploadResume, deleteResume } from '../services/resumeService';
import { analyzeResume, getResumeAnalysis } from '../services/aiService';
import AnalysisResult from '../components/AnalysisResult';

export default function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Per-resume state, keyed by resume id, so multiple resumes don't interfere with each other
  const [analyses, setAnalyses] = useState({});     // { [resumeId]: resultObject }
  const [analyzing, setAnalyzing] = useState({});   // { [resumeId]: true/false }
  const [analysisErrors, setAnalysisErrors] = useState({});

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      const res = await getResumes();
      const list = res.data.results ?? res.data;
      setResumes(list);
      // Check for existing analyses so we don't force a re-run on every visit
      list.forEach((r) => checkExistingAnalysis(r.id));
    } catch {
      setError('Could not load resumes. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  const checkExistingAnalysis = async (resumeId) => {
    try {
      const res = await getResumeAnalysis(resumeId);
      setAnalyses((prev) => ({ ...prev, [resumeId]: res.data.result }));
    } catch {
      // 404 just means "not analyzed yet" — not an error worth surfacing
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      await uploadResume(file);
      await fetchResumes();
    } catch (err) {
      setError(err.response?.data?.file?.[0] || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this resume?')) return;
    await deleteResume(id);
    fetchResumes();
  };

  const handleAnalyze = async (resumeId) => {
    setAnalysisErrors((prev) => ({ ...prev, [resumeId]: '' }));
    setAnalyzing((prev) => ({ ...prev, [resumeId]: true }));
    try {
      const res = await analyzeResume(resumeId);
      setAnalyses((prev) => ({ ...prev, [resumeId]: res.data.result }));
    } catch (err) {
      const message = err.response?.data?.detail || 'Analysis failed. Please try again.';
      setAnalysisErrors((prev) => ({ ...prev, [resumeId]: message }));
    } finally {
      setAnalyzing((prev) => ({ ...prev, [resumeId]: false }));
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My Resumes</h1>

      <label className="inline-block bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700 mb-4">
        {uploading ? 'Uploading...' : 'Upload PDF'}
        <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" disabled={uploading} />
      </label>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <div className="bg-white rounded-lg shadow divide-y">
        {loading ? (
          <p className="p-4 text-gray-500">Loading resumes...</p>
        ) : resumes.length === 0 ? (
          <p className="p-4 text-gray-500">No resumes uploaded yet.</p>
        ) : (
          resumes.map((r) => (
            <div key={r.id} className="p-4">
              <div className="flex justify-between items-center">
                <a href={r.file} target="_blank" rel="noopener noreferrer" className="text-blue-600">
                  {r.original_filename}
                </a>
                <div className="flex gap-3 text-sm items-center">
                  <button
                    onClick={() => handleAnalyze(r.id)}
                    disabled={analyzing[r.id]}
                    className="text-indigo-600 disabled:opacity-50"
                  >
                    {analyzing[r.id]
                      ? 'Analyzing... (this can take a few seconds)'
                      : analyses[r.id] ? 'Re-analyze' : 'Analyze'}
                  </button>
                  <button onClick={() => handleDelete(r.id)} className="text-red-600">
                    Delete
                  </button>
                </div>
              </div>

              {analysisErrors[r.id] && (
                <p className="text-red-600 text-sm mt-2">{analysisErrors[r.id]}</p>
              )}

              {analyses[r.id] && <AnalysisResult result={analyses[r.id]} />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
