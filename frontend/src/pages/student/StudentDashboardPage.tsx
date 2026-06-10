export function StudentDashboardPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Bảng điểm của tôi</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Điểm trung bình</h3>
          <p className="text-3xl font-bold text-primary-600">8.2</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Bài đã làm</h3>
          <p className="text-3xl font-bold text-primary-600">15</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Xếp hạng lớp</h3>
          <p className="text-3xl font-bold text-primary-600">5/42</p>
        </div>
      </div>
      <div className="mt-6 bg-white rounded-lg shadow">
        <h3 className="font-medium p-4 border-b">Bài kiểm tra gần đây</h3>
        <div className="divide-y">
          <div className="p-4 flex justify-between items-center">
            <div>
              <p className="font-medium">Bài kiểm tra chương 3</p>
              <p className="text-sm text-gray-500">15/01/2026</p>
            </div>
            <span className="text-lg font-bold text-green-600">8.5/10</span>
          </div>
        </div>
      </div>
    </div>
  );
}
