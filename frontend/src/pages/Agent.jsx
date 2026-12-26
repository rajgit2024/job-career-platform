import { useState } from 'react';
import { Link } from 'react-router-dom';
import { askAgent } from '../services/agentService';
import { useVoxelHud } from '../components/VoxelPlayerHud';

const EXAMPLES = [
  'Which of my saved jobs fits my skills best?',
  'What should I learn next based on my saved jobs?',
  'Should I apply to my most recent saved job? Compare it with my resume.',
];

export default function Agent() {
  const { triggerAction, hoverLabel } = useVoxelHud();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleAsk = async (e) => {
    e.preventDefault();
    triggerAction('AGENT');
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await askAgent(question.trim());
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8">
      <Link to="/dashboard" className="text-sm font-medium text-brand hover:underline">← Dashboard</Link>
      <h1 className="font-pixel mt-2 mb-1 text-lg text-fg sm:text-xl">AI Career Agent</h1>
      <p className="mb-6 text-sm text-muted">
        The agent decides which of your data to look up. It can read your jobs, resumes and
        documents, and it never changes anything.
      </p>

      <form onSubmit={handleAsk}>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about your jobs, resume, or what to do next..."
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
          {loading ? 'Working... (10-30 seconds)' : 'Ask the agent'}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      {result && (
        <div className="voxel-panel mt-6 p-5">
          <p className="whitespace-pre-wrap text-sm text-fg">{result.answer}</p>

          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-fg">What the agent did</p>
            {result.steps.length === 0 ? (
              <p className="text-xs text-muted">It answered without looking anything up.</p>
            ) : (
              <ol className="space-y-1">
                {result.steps.map((s, i) => (
                  <li key={i} className="text-xs text-muted">
                    <span className="voxel-panel-subtle px-1.5 py-0.5 font-mono text-fg">{s.tool}</span>{' '}
                    {Object.keys(s.args).length > 0 && (
                      <span className="text-muted">{JSON.stringify(s.args)} </span>
                    )}
                    {!s.ok && <span className="text-red-500">(failed)</span>}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <p className="mt-4 text-xs text-muted">
            Generated from your data and it can still be wrong. Check it against the steps above.
          </p>
        </div>
      )}
    </div>
  );
}
