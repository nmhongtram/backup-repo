export function UploadSubmissionsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Tải lên bài làm</h1>
      <div className="max-w-3xl bg-white rounded-lg shadow p-6">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <p className="text-gray-600 mb-4">Kéo thả file ảnh bài làm vào đây</p>
          <p className="text-sm text-gray-500 mb-4">hoặc</p>
          <button className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">
            Chọn file
          </button>
          <p className="text-xs text-gray-500 mt-4">Hỗ trợ: JPG, PNG, PDF (tối đa 10MB/file)</p>
        </div>
      </div>
    </div>
  );
}
