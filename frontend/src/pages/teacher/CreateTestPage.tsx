export function CreateTestPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Tạo bài kiểm tra</h1>
      <div className="max-w-2xl bg-white rounded-lg shadow p-6">
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề bài kiểm tra</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Đề kiểm tra chương 3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lớp học</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
              <option>Chọn lớp</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rubric (ma trận điểm)</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
              <option>Chọn rubric</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Điểm tối đa</label>
              <input
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Thời gian (phút)</label>
              <input
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="45"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2 px-4 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Tạo bài kiểm tra
          </button>
        </form>
      </div>
    </div>
  );
}
