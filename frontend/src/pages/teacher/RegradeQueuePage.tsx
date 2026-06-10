export function RegradeQueuePage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Hàng đợi phúc khảo</h1>
      <div className="space-y-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-medium">Nguyễn Văn B - Bài kiểm tra chương 3</h3>
              <p className="text-sm text-gray-500">Yêu cầu: 7.5 → 8.5 điểm</p>
              <p className="text-sm text-gray-500">Lý do: Sai sót khi chấm</p>
            </div>
            <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-sm rounded">Chờ duyệt</span>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
              Duyệt
            </button>
            <button className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
              Từ chối
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
