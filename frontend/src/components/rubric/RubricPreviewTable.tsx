import type { Rubric } from '@/types';

interface RubricPreviewTableProps {
  rubric: Rubric;
  onEdit?: () => void;
}

export function RubricPreviewTable({ rubric, onEdit }: RubricPreviewTableProps) {
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b flex justify-between items-center">
        <h3 className="font-medium">{rubric.title}</h3>
        {onEdit && (
          <button onClick={onEdit} className="text-sm text-primary-600 hover:underline">
            Chỉnh sửa
          </button>
        )}
      </div>
      <table className="min-w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase w-12">#</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tiêu chí</th>
            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase w-24">Điểm</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {rubric.criteria.map((c) => (
            <tr key={c.id}>
              <td className="px-6 py-4 text-sm text-gray-500">{c.order}</td>
              <td className="px-6 py-4 text-sm">{c.content}</td>
              <td className="px-6 py-4 text-sm text-center font-medium">{c.maxScore}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-gray-50">
          <tr>
            <td colSpan={2} className="px-6 py-3 text-sm font-medium">Tổng cộng</td>
            <td className="px-6 py-3 text-sm text-center font-bold">{rubric.totalScore}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
