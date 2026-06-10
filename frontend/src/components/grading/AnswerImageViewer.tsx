import { useState } from 'react';
import type { GradingAnnotation } from '@/types';

interface AnswerImageViewerProps {
  images: string[];
  annotations?: GradingAnnotation[];
  onAnnotationAdd?: (annotation: Omit<GradingAnnotation, 'id'>) => void;
}

export function AnswerImageViewer({ images, annotations = [] }: AnswerImageViewerProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [zoom, setZoom] = useState(100);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-2 bg-gray-100 rounded-t-lg">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
            disabled={currentPage === 0}
            className="px-2 py-1 bg-white rounded border disabled:opacity-50"
          >
            ←
          </button>
          <span className="text-sm">
            Trang {currentPage + 1} / {images.length}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(images.length - 1, p + 1))}
            disabled={currentPage === images.length - 1}
            className="px-2 py-1 bg-white rounded border disabled:opacity-50"
          >
            →
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => Math.max(50, z - 25))}
            className="px-2 py-1 bg-white rounded border"
          >
            -
          </button>
          <span className="text-sm w-12 text-center">{zoom}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(200, z + 25))}
            className="px-2 py-1 bg-white rounded border"
          >
            +
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-gray-200 p-4 flex justify-center">
        <div
          className="relative bg-white shadow-lg"
          style={{
            width: `${(793 * zoom) / 100}px`,
            height: `${(1123 * zoom) / 100}px`,
          }}
        >
          {images[currentPage] ? (
            <img
              src={images[currentPage]}
              alt={`Trang ${currentPage + 1}`}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              Không có ảnh
            </div>
          )}
          {annotations
            .filter((a) => a.pageNumber === currentPage + 1)
            .map((annotation) => (
              <div
                key={annotation.id}
                className="absolute"
                style={{
                  left: `${annotation.x}%`,
                  top: `${annotation.y}%`,
                  width: annotation.width ? `${annotation.width}%` : undefined,
                  height: annotation.height ? `${annotation.height}%` : undefined,
                  border: annotation.type === 'circle' ? '2px solid' : undefined,
                  borderColor: annotation.color,
                  borderRadius: annotation.type === 'circle' ? '50%' : undefined,
                  backgroundColor:
                    annotation.type === 'highlight' ? annotation.color + '40' : undefined,
                }}
              />
            ))}
        </div>
      </div>
    </div>
  );
}
