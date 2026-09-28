import { ListSection } from './AnalysisResult';

export default function JobAnalysisResult({ result }) {
  return (
    <div className="bg-gray-50 border rounded-lg p-4 mt-2">
      {result.experience && (
        <div className="mb-3">
          <p className="text-sm font-semibold text-gray-700 mb-1">Experience</p>
          <p className="text-sm">{result.experience}</p>
        </div>
      )}
      <ListSection title="Required Skills" items={result.required_skills} color="bg-red-100 text-red-800" />
      <ListSection title="Preferred Skills" items={result.preferred_skills} color="bg-amber-100 text-amber-800" />
      <ListSection title="Technologies" items={result.technologies} color="bg-blue-100 text-blue-800" />
      {result.responsibilities?.length > 0 && (
        <div className="mb-1">
          <p className="text-sm font-semibold text-gray-700 mb-1">Responsibilities</p>
          <ul className="list-disc list-inside text-sm text-gray-700">
            {result.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}