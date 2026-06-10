export function GradebookPage() {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Bảng điểm</h1>
        <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
          Xuất Excel
        </button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Họ tên</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Điểm</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">%</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Xếp loại</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            <tr>
              <td className="px-6 py-4">Nguyễn Văn A</td>
              <td className="px-6 py-4">8.5/10</td>
              <td className="px-6 py-4">85%</td>
              <td className="px-6 py-4">
                <span className="px-2 py-1 bg-green-100 text-green-700 text-sm rounded">Giỏi</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
