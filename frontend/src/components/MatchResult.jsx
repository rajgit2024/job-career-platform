import { ListSection } from './AnalysisResult';

function barColor(score) {
  if (score >= 75) return 'bg-green-500';
  if (score >= 50) return 'bg-amber-500';
  return 'bg-red-500';
}

export default function MatchResult({ match }) {
  const { score, result } = match;

  return (
    <div className="bg-white rounded-lg shadow p-6 mt-4">
      <div className="flex justify-between items-center mb-2">
        <p className="text-lg font-semibold">Match Score</p>
        <p className="text-2xl font-bold">{score}%</p>
      </div>
      <div className="w-full bg-gray-200 rounded h-2 mb-5">
        <div className={`h-2 rounded ${barColor(score)}`} style={{ width: `${score}%` }} />
      </div>

      <ListSection title="Required skills you have" items={result.matched_required} color="bg-green-100 text-green-800" />
      <ListSection title="Required skills missing" items={result.missing_required} color="bg-red-100 text-red-800" />
      <ListSection title="Preferred skills you have" items={result.matched_preferred} color="bg-green-100 text-green-800" />
      <ListSection title="Preferred skills missing" items={result.missing_preferred} color="bg-amber-100 text-amber-800" />

      {result.recommendation && (
        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-700 mb-1">Recommendation</p>
          <p className="text-sm text-gray-700">{result.recommendation}</p>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-5">
        This is an estimate based on skill overlap (required skills 70%, preferred 30%). It does not
        measure experience level or project quality, and it is not a hiring decision.
      </p>
    </div>
  );
}
export function VoxelResultCard({ title, badge, children }) {
  return (
    <div className="voxel-panel-subtle mt-3 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        {title && <h3 className="font-pixel text-xs text-fg">{title}</h3>}
        {badge && (
          <span className="voxel-panel px-2 py-0.5 font-mono text-xs text-fg">
            {badge}
          </span>
        )}
      </div>
      <div className="space-y-2 text-sm text-fg">{children}</div>
    </div>
  );
}
