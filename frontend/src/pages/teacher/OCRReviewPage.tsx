export function OCRReviewPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Duyệt kết quả OCR</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium mb-4">Ảnh bài làm</h3>
          <div className="aspect-[3/4] bg-gray-100 rounded flex items-center justify-center">
            <span className="text-gray-400">Preview ảnh</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium mb-4">Văn bản OCR</h3>
          <div className="p-4 bg-gray-50 rounded min-h-[400px]">
            <p className="text-gray-700 whitespace-pre-wrap">
              Văn bản được trích xuất từ ảnh sẽ hiển thị ở đây...
            </p>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="text-sm text-gray-500">Độ chính xác:</span>
            <span className="px-2 py-1 bg-green-100 text-green-700 text-sm rounded">85%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
