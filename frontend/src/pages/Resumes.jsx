import { useEffect, useState } from 'react';
import { getResumes, uploadResume, deleteResume } from '../services/resumeService';
import { analyzeResume, getResumeAnalysis } from '../services/aiService';
import AnalysisResult from '../components/AnalysisResult';
import { useVoxelHud } from '../components/VoxelPlayerHud';

export default function Resumes() {
  const { triggerAction, hoverLabel } = useVoxelHud();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const [analyses, setAnalyses] = useState({});
  const [analyzing, setAnalyzing] = useState({});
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
      // 404 just means "not analyzed yet"
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    triggerAction('LOOT', e.clientX);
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

  const handleAnalyze = async (resumeId, e) => {
    triggerAction('SCAN', e?.clientX);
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
    <div className="mx-auto max-w-2xl p-4 sm:p-8">
      <h1 className="font-pixel mb-6 text-lg text-fg sm:text-xl">My Resumes</h1>

      <label
        onMouseEnter={(e) => hoverLabel('UPLOAD', e.clientX)}
        className="voxel-btn mb-5 inline-block cursor-pointer bg-[var(--voxel-grass)] px-4 py-2 text-sm font-semibold text-white"
      >
        {uploading ? 'Uploading...' : 'Upload PDF'}
        <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" disabled={uploading} />
      </label>

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      <div className="voxel-panel divide-y divide-line">
        {loading ? (
          <p className="p-4 text-muted">Loading resumes...</p>
        ) : resumes.length === 0 ? (
          <p className="p-4 text-muted">No resumes uploaded yet.</p>
        ) : (
          resumes.map((r) => (
            <div key={r.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={r.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand underline"
                >
                  {r.original_filename}
                </a>
                <div className="flex items-center gap-2 text-sm">
                  <button
                    onClick={(e) => handleAnalyze(r.id, e)}
                    disabled={analyzing[r.id]}
                    className="voxel-btn bg-indigo-600 px-3 py-1 text-white disabled:opacity-50"
                  >
                    {analyzing[r.id]
                      ? 'Analyzing... (this can take a few seconds)'
                      : analyses[r.id] ? 'Re-analyze' : 'Analyze'}
                  </button>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="voxel-btn bg-red-600 px-3 py-1 text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {analysisErrors[r.id] && (
                <p className="mt-2 text-sm text-red-500">{analysisErrors[r.id]}</p>
              )}

              {analyses[r.id] && <AnalysisResult result={analyses[r.id]} />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
