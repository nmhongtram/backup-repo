export function MistakeAnalyticsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Phân tích lỗi sai</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-medium mb-4">Lỗi phổ biến nhất</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-red-50 rounded">
              <span>Sai dấu trong phương trình</span>
              <span className="font-bold text-red-600">23 lần</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-orange-50 rounded">
              <span>Tính sai hệ số</span>
              <span className="font-bold text-orange-600">18 lần</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded">
              <span>Thiếu đơn vị</span>
              <span className="font-bold text-yellow-600">12 lần</span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-medium mb-4">Biểu đồ phân bố điểm</h3>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
            <span className="text-gray-400">Chart placeholder</span>
          </div>
        </div>
      </div>
    </div>
  );
}
