import { useState } from 'react';
import { Link } from 'react-router-dom';
import { askQuestion } from '../services/ragService';
import { useVoxelHud } from '../components/VoxelPlayerHud';

const EXAMPLES = [
  'Which of my projects are most relevant to backend roles?',
  'What cloud and deployment experience do I have?',
  'Which technologies do my saved jobs ask for?',
];

export default function Ask() {
  const { triggerAction, hoverLabel } = useVoxelHud();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleAsk = async (e) => {
    e.preventDefault();
    triggerAction('RAG');
    setError('');
    setLoading(true);
    try {
      const res = await askQuestion(question.trim());
      setResult(res.data);
    } catch (err) {
      setResult(null);
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8">
      <Link to="/dashboard" className="text-sm font-medium text-brand hover:underline">← Dashboard</Link>
      <h1 className="font-pixel mt-2 mb-1 text-lg text-fg sm:text-xl">Ask Your Documents</h1>
      <p className="mb-6 text-sm text-muted">
        Answers come from your own resumes and saved jobs. Build the index on the Knowledge Base page first.
      </p>

      <form onSubmit={handleAsk}>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about your career documents..."
          className="voxel-input mb-2 w-full px-3 py-2 text-sm"
          rows={3}
          minLength={5}
          maxLength={500}
          required
        />
        <div className="mb-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              type="button"
              key={ex}
              onClick={(e) => {
                setQuestion(ex);
                triggerAction('QUEST', e.clientX);
              }}
              onMouseEnter={(e) => hoverLabel('PROMPT', e.clientX)}
              className="voxel-btn bg-surface-2 px-2.5 py-1 text-xs text-fg"
            >
              {ex}
            </button>
          ))}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="voxel-btn bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'Thinking... (a few seconds)' : 'Ask'}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      {result && (
        <div className="voxel-panel mt-6 p-5">
          {!result.grounded && (
            <p className="mb-2 text-xs text-amber-500">No relevant passages found, so no AI answer was generated.</p>
          )}
          <p className="whitespace-pre-wrap text-sm text-fg">{result.answer}</p>

          {result.grounded && result.sources.length === 0 && (
            <p className="mt-3 text-xs text-amber-500">
              The AI didn't cite any sources, so treat this answer with caution.
            </p>
          )}

          {result.sources.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-semibold text-fg">Sources</p>
              {result.sources.map((s) => (
                <div key={s.number} className="voxel-panel-subtle p-3">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-fg">
                      [{s.number}] {s.title}{' '}
                      <span className="text-muted">({s.source_type === 'resume' ? 'resume' : 'job'})</span>
                    </p>
                    <span className="font-mono text-xs text-muted">
                      {Math.max(0, Math.round(s.similarity * 100))}% similar
                    </span>
                  </div>
                  <p className="line-clamp-3 text-xs text-muted">{s.text}</p>
                </div>
              ))}
            </div>
          )}

          <p className="mt-4 text-xs text-muted">
            Generated from retrieved passages. It can still be wrong, so check the sources.
            {result.top_similarity !== null && ` Best match similarity: ${result.top_similarity}.`}
          </p>
        </div>
      )}
    </div>
  );
}
