interface RubricUploadBoxProps {
  isUploading?: boolean;
}

export function RubricUploadBox({ isUploading }: RubricUploadBoxProps) {
  return (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-400 transition-colors">
      <svg
        className="mx-auto h-12 w-12 text-gray-400"
        stroke="currentColor"
        fill="none"
        viewBox="0 0 48 48"
      >
        <path
          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="mt-2 text-sm text-gray-600">Kéo thả file rubric vào đây</p>
      <p className="mt-1 text-xs text-gray-500">Hỗ trợ: PDF, JPG, PNG</p>
      {isUploading ? (
        <p className="mt-4 text-primary-600">Đang xử lý...</p>
      ) : (
        <button className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">
          Chọn file
        </button>
      )}
    </div>
  );
}
