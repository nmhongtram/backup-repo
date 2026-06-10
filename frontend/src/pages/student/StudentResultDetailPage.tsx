import { useParams } from 'react-router-dom';

export function StudentResultDetailPage() {
  const { gradeId } = useParams();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Chi tiết bài làm - {gradeId}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <h3 className="font-medium mb-4">Bài làm</h3>
          <div className="aspect-[3/4] bg-gray-100 rounded flex items-center justify-center">
            <span className="text-gray-400">Hình ảnh bài làm</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-medium mb-4">Điểm chi tiết</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Tiêu chí 1</span>
              <span className="font-medium">7/10</span>
            </div>
            <div className="flex justify-between">
              <span>Tiêu chí 2</span>
              <span className="font-medium">8/10</span>
            </div>
          </div>
          <div className="border-t mt-4 pt-4">
            <div className="flex justify-between text-lg font-bold">
              <span>Tổng</span>
              <span className="text-primary-600">15/20</span>
            </div>
          </div>
          <button className="mt-4 w-full py-2 px-4 bg-primary-600 text-white rounded-md hover:bg-primary-700">
            Yêu cầu phúc khảo
          </button>
        </div>
      </div>
    </div>
  );
}
