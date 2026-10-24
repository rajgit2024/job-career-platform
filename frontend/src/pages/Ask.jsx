import { useState } from 'react';
import { Link } from 'react-router-dom';
import { askQuestion } from '../services/ragService';

const EXAMPLES = [
  'Which of my projects are most relevant to backend roles?',
  'What cloud and deployment experience do I have?',
  'Which technologies do my saved jobs ask for?',
];

export default function Ask() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleAsk = async (e) => {
    e.preventDefault();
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
    <div className="p-8 max-w-2xl mx-auto">
      <Link to="/dashboard" className="text-sm text-blue-600">← Dashboard</Link>
      <h1 className="text-2xl font-bold mt-2 mb-1">Ask Your Documents</h1>
      <p className="text-sm text-gray-500 mb-6">
        Answers come from your own resumes and saved jobs. Build the index on the Knowledge Base page first.
      </p>

      <form onSubmit={handleAsk}>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about your career documents..."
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
          {loading ? 'Thinking... (a few seconds)' : 'Ask'}
        </button>
      </form>

      {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

      {result && (
        <div className="bg-white rounded-lg shadow p-5 mt-6">
          {!result.grounded && (
            <p className="text-xs text-amber-700 mb-2">No relevant passages found, so no AI answer was generated.</p>
          )}
          <p className="text-sm text-gray-800 whitespace-pre-wrap">{result.answer}</p>

          {result.grounded && result.sources.length === 0 && (
            <p className="text-xs text-amber-700 mt-3">
              The AI didn't cite any sources, so treat this answer with caution.
            </p>
          )}

          {result.sources.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-semibold text-gray-700">Sources</p>
              {result.sources.map((s) => (
                <div key={s.number} className="border rounded p-3 bg-gray-50">
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-xs font-medium">
                      [{s.number}] {s.title}{' '}
                      <span className="text-gray-400">({s.source_type === 'resume' ? 'resume' : 'job'})</span>
                    </p>
                    <span className="text-xs text-gray-500">
                      {Math.max(0, Math.round(s.similarity * 100))}% similar
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-3">{s.text}</p>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-gray-400 mt-4">
            Generated from retrieved passages. It can still be wrong, so check the sources.
            {result.top_similarity !== null && ` Best match similarity: ${result.top_similarity}.`}
          </p>
        </div>
      )}
    </div>
  );
}