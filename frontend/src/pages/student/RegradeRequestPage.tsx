export function RegradeRequestPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Yêu cầu phúc khảo</h1>
      <div className="max-w-2xl bg-white rounded-lg shadow p-6">
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bài kiểm tra</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
              <option>Chọn bài kiểm tra</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Điểm hiện tại</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
              value="7.5"
              disabled
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Điểm mong muốn</label>
            <input
              type="number"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="8.5"
              step="0.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lý do</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
              <option value="calculation_error">Sai sót khi tính điểm</option>
              <option value="missed_criteria">Bỏ sót tiêu chí</option>
              <option value="unclear_rubric">Ma trận điểm chưa rõ ràng</option>
              <option value="other">Khác</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              rows={4}
              placeholder="Giải thích lý do bạn cho rằng điểm cần được điều chỉnh..."
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 px-4 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Gửi yêu cầu
          </button>
        </form>
      </div>
    </div>
  );
}
