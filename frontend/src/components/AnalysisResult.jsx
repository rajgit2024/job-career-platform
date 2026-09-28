export function ListSection({ title, items, color }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="mb-3">
      <p className="text-sm font-semibold text-gray-700 mb-1">{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className={`text-xs px-2 py-1 rounded ${color}`}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function AnalysisResult({ result }) {
  return (
    <div className="bg-gray-50 border rounded-lg p-4 mt-2">
      <ListSection title="Skills" items={result.skills} color="bg-blue-100 text-blue-800" />
      <ListSection title="Strengths" items={result.strengths} color="bg-green-100 text-green-800" />
      <ListSection title="Missing Skills" items={result.missing_skills} color="bg-amber-100 text-amber-800" />
      <ListSection title="Suggestions" items={result.suggestions} color="bg-purple-100 text-purple-800" />
    </div>
  );
}