import type { RubricCriteria } from '@/types';

interface RubricItemCardProps {
  criteria: RubricCriteria;
  score: number;
  onScoreChange: (score: number) => void;
}

export function RubricItemCard({
  criteria,
  score,
  onScoreChange,
}: RubricItemCardProps) {
  return (
    <div className="p-4 bg-gray-50 rounded-lg space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-700">{criteria.content}</p>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <input
            type="number"
            value={score}
            onChange={(e) => onScoreChange(Number(e.target.value))}
            min={0}
            max={criteria.maxScore}
            className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
          />
          <span className="text-sm text-gray-500">/{criteria.maxScore}</span>
        </div>
      </div>
      {criteria.levels.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-gray-500">Mức điểm:</p>
          {criteria.levels.map((level, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs">
              <span className="font-medium text-gray-600">{level.score}:</span>
              <span className="text-gray-600">{level.description}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
