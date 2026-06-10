import { useParams } from 'react-router-dom';

export function GradingEditorPage() {
  const { submissionId } = useParams();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Chấm điểm - {submissionId}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-4">
          <h3 className="font-medium mb-4">Ảnh bài làm</h3>
          <div className="aspect-[3/4] bg-gray-100 rounded flex items-center justify-center">
            <span className="text-gray-400">Ảnh với annotation overlay</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium mb-4">Rubric & Điểm</h3>
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded">
              <div className="flex justify-between">
                <span>Tiêu chí 1</span>
                <span className="font-medium">7/10</span>
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <div className="flex justify-between">
                <span>Tiêu chí 2</span>
                <span className="font-medium">8/10</span>
              </div>
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>Tổng cộng</span>
                <span className="text-primary-600">15/20</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
