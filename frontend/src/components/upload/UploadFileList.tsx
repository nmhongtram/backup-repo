import { X } from 'lucide-react';

export interface UploadFileItem {
  id: string;
  name: string;
  size: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  progress?: number;
  error?: string;
}

interface UploadFileListProps {
  files: UploadFileItem[];
  onRemove: (id: string) => void;
}

export function UploadFileList({ files, onRemove }: UploadFileListProps) {
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-2">
      {files.map((file) => (
        <div
          key={file.id}
          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-2 h-2 rounded-full ${
                file.status === 'done'
                  ? 'bg-green-500'
                  : file.status === 'error'
                  ? 'bg-red-500'
                  : file.status === 'uploading'
                  ? 'bg-blue-500 animate-pulse'
                  : 'bg-gray-400'
              }`}
            />
            <div>
              <p className="text-sm font-medium text-gray-700 truncate max-w-[200px]">
                {file.name}
              </p>
              <p className="text-xs text-gray-500">
                {formatSize(file.size)}
                {file.status === 'uploading' && file.progress !== undefined && (
                  <span> - {file.progress}%</span>
                )}
                {file.status === 'error' && file.error && (
                  <span className="text-red-500"> - {file.error}</span>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={() => onRemove(file.id)}
            className="p-1 text-gray-400 hover:text-red-500"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
