import { useState } from 'react';
import type { RubricCriteria } from '@/types';

interface RubricManualInputProps {
  onSave: (criteria: RubricCriteria[]) => void;
  initialData?: RubricCriteria[];
}

export function RubricManualInput({ onSave, initialData = [] }: RubricManualInputProps) {
  const [criteria, setCriteria] = useState<RubricCriteria[]>(
    initialData.length > 0 ? initialData : []
  );

  const addCriteria = () => {
    setCriteria([
      ...criteria,
      {
        id: Date.now().toString(),
        order: criteria.length + 1,
        content: '',
        maxScore: 10,
        levels: [],
      },
    ]);
  };

  const updateCriteria = (index: number, field: keyof RubricCriteria, value: unknown) => {
    const updated = [...criteria];
    updated[index] = { ...updated[index], [field]: value };
    setCriteria(updated);
  };

  return (
    <div className="space-y-4">
      {criteria.map((c, index) => (
        <div key={c.id} className="p-4 bg-gray-50 rounded-lg space-y-3">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nội dung tiêu chí</label>
              <textarea
                value={c.content}
                onChange={(e) => updateCriteria(index, 'content', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                rows={2}
                placeholder="Mô tả tiêu chí..."
              />
            </div>
            <div className="w-24">
              <label className="block text-sm font-medium text-gray-700 mb-1">Điểm tối đa</label>
              <input
                type="number"
                value={c.maxScore}
                onChange={(e) => updateCriteria(index, 'maxScore', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                min={0}
              />
            </div>
          </div>
        </div>
      ))}
      <button
        onClick={addCriteria}
        className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-primary-400 hover:text-primary-600"
      >
        + Thêm tiêu chí
      </button>
      {criteria.length > 0 && (
        <button
          onClick={() => onSave(criteria)}
          className="w-full py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
        >
          Lưu rubric
        </button>
      )}
    </div>
  );
}
