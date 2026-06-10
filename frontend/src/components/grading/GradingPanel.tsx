import type { RubricCriteria, GradingScore } from '@/types';
import { RubricItemCard } from './RubricItemCard';
import { FeedbackEditor } from './FeedbackEditor';

interface GradingPanelProps {
  criteria: RubricCriteria[];
  scores: GradingScore[];
  overallFeedback?: string;
  onScoreChange: (criteriaId: string, score: number) => void;
  onFeedbackChange: (feedback: string) => void;
  totalScore: number;
  maxScore: number;
}

export function GradingPanel({
  criteria,
  scores,
  overallFeedback,
  onScoreChange,
  onFeedbackChange,
  totalScore,
  maxScore,
}: GradingPanelProps) {
  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow">
      <div className="p-4 border-b">
        <h3 className="font-medium">Rubric & Điểm</h3>
      </div>
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {criteria.map((c) => {
          const currentScore = scores.find((s) => s.criteriaId === c.id);
          return (
            <RubricItemCard
              key={c.id}
              criteria={c}
              score={currentScore?.score ?? 0}
              onScoreChange={(score) => onScoreChange(c.id, score)}
            />
          );
        })}
      </div>
      <div className="p-4 border-t">
        <div className="flex justify-between text-lg font-bold mb-4">
          <span>Tổng cộng</span>
          <span className="text-primary-600">
            {totalScore}/{maxScore}
          </span>
        </div>
        <FeedbackEditor
          value={overallFeedback || ''}
          onChange={onFeedbackChange}
          placeholder="Nhận xét tổng quát..."
        />
      </div>
    </div>
  );
}
