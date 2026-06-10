import { useState } from 'react';
import type { RubricCriteria } from '@/types';

interface RubricInputTabsProps {
  onSave?: (criteria: RubricCriteria[]) => void;
  initialData?: RubricCriteria[];
}

export function RubricInputTabs({ initialData = [] }: RubricInputTabsProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'manual'>('upload');
  const [criteria, setCriteria] = useState<RubricCriteria[]>(initialData);

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="border-b">
        <nav className="flex">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 ${activeTab === 'upload' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
          >
            Tải lên rubric
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`px-4 py-2 ${activeTab === 'manual' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
          >
            Nhập thủ công
          </button>
        </nav>
      </div>
      <div className="p-4">
        {activeTab === 'upload' ? (
          <div className="text-center p-8 border-2 border-dashed border-gray-300 rounded-lg">
            <p className="text-gray-600">Kéo thả file rubric (PDF, ảnh)</p>
            <button className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-md">
              Chọn file
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600">Nhập rubric thủ công cho từng tiêu chí...</p>
            {criteria.length === 0 && (
              <button
                onClick={() => setCriteria([{ id: '1', order: 1, content: '', maxScore: 10, levels: [] }])}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md"
              >
                + Thêm tiêu chí
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
