import { useState } from 'react';
import { Link } from 'react-router-dom';
import { askAgent } from '../services/agentService';

const EXAMPLES = [
  'Which of my saved jobs fits my skills best?',
  'What should I learn next based on my saved jobs?',
  'Should I apply to my most recent saved job? Compare it with my resume.',
];

export default function Agent() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleAsk = async (e) => {
    e.preventDefault();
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
    <div className="p-8 max-w-2xl mx-auto">
      <Link to="/dashboard" className="text-sm text-blue-600">← Dashboard</Link>
      <h1 className="text-2xl font-bold mt-2 mb-1">AI Career Agent</h1>
      <p className="text-sm text-gray-500 mb-6">
        The agent decides which of your data to look up. It can read your jobs, resumes and
        documents, and it never changes anything.
      </p>

      <form onSubmit={handleAsk}>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about your jobs, resume, or what to do next..."
          className="w-full border rounded px-3 py-2 mb-2"
          rows={3}
          minLength={5}
          maxLength={500}
          required
        />
        <div className="flex flex-wrap gap-2 mb-3">
          {EXAMPLES.map((ex) => (
            <button
              type="button"
              key={ex}
              onClick={() => setQuestion(ex)}
              className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200"
            >
              {ex}
            </button>
          ))}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Working... (10-30 seconds)' : 'Ask the agent'}
        </button>
      </form>

      {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

      {result && (
        <div className="bg-white rounded-lg shadow p-5 mt-6">
          <p className="text-sm text-gray-800 whitespace-pre-wrap">{result.answer}</p>

          <div className="mt-5">
            <p className="text-sm font-semibold text-gray-700 mb-2">What the agent did</p>
            {result.steps.length === 0 ? (
              <p className="text-xs text-gray-500">It answered without looking anything up.</p>
            ) : (
              <ol className="space-y-1">
                {result.steps.map((s, i) => (
                  <li key={i} className="text-xs text-gray-600">
                    <span className="font-mono bg-gray-100 px-1 rounded">{s.tool}</span>{' '}
                    {Object.keys(s.args).length > 0 && (
                      <span className="text-gray-400">{JSON.stringify(s.args)} </span>
                    )}
                    {!s.ok && <span className="text-red-600">(failed)</span>}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <p className="text-xs text-gray-400 mt-4">
            Generated from your data and it can still be wrong. Check it against the steps above.
          </p>
        </div>
      )}
    </div>
  );
}