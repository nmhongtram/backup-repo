interface AnnotationTooltipProps {
  content: string;
  x: number;
  y: number;
  onClose: () => void;
}

export function AnnotationTooltip({ content, x, y, onClose }: AnnotationTooltipProps) {
  return (
    <div
      className="absolute z-50 bg-white shadow-lg rounded-lg p-3 max-w-xs"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        transform: 'translate(-50%, -100%)',
      }}
    >
      <button
        onClick={onClose}
        className="absolute -top-2 -right-2 w-5 h-5 bg-gray-200 rounded-full text-xs"
      >
        ×
      </button>
      <p className="text-sm text-gray-700 whitespace-pre-wrap">{content}</p>
    </div>
  );
}
