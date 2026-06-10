export function ClassesPage() {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Danh sách lớp học</h1>
        <button className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">
          + Tạo lớp mới
        </button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên lớp</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Môn</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khối</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">HS</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            <tr>
              <td className="px-6 py-4">10A1</td>
              <td className="px-6 py-4">Toán</td>
              <td className="px-6 py-4">10</td>
              <td className="px-6 py-4">42</td>
              <td className="px-6 py-4">
                <button className="text-primary-600 hover:underline">Xem</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
