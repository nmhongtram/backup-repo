import type { GradingAnnotation } from '@/types';

interface AnnotationOverlayProps {
  annotations: GradingAnnotation[];
  currentTool?: GradingAnnotation['type'];
  toolColor?: string;
}

export function AnnotationOverlay({
  annotations,
  currentTool,
  toolColor: _toolColor,
}: AnnotationOverlayProps) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {annotations.map((annotation) => {
        const style: React.CSSProperties = {
          position: 'absolute',
          left: `${annotation.x}%`,
          top: `${annotation.y}%`,
          width: annotation.width ? `${annotation.width}%` : undefined,
          height: annotation.height ? `${annotation.height}%` : undefined,
          borderColor: annotation.color,
        };

        switch (annotation.type) {
          case 'highlight':
            return (
              <div
                key={annotation.id}
                style={{
                  ...style,
                  backgroundColor: annotation.color + '40',
                }}
              />
            );
          case 'circle':
            return (
              <div
                key={annotation.id}
                style={{
                  ...style,
                  border: `2px solid ${annotation.color}`,
                  borderRadius: '50%',
                }}
              />
            );
          case 'arrow':
            return (
              <div key={annotation.id} style={style}>
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <marker
                      id={`arrow-${annotation.id}`}
                      markerWidth="10"
                      markerHeight="10"
                      refX="9"
                      refY="3"
                      orient="auto"
                    >
                      <path d="M0,0 L0,6 L9,3 z" fill={annotation.color} />
                    </marker>
                  </defs>
                  <line
                    x1="0"
                    y1="50"
                    x2="100"
                    y2="50"
                    stroke={annotation.color}
                    strokeWidth="2"
                    markerEnd={`url(#arrow-${annotation.id})`}
                  />
                </svg>
              </div>
            );
          case 'text':
            return (
              <div
                key={annotation.id}
                style={{
                  ...style,
                  backgroundColor: '#fef3c7',
                  color: annotation.color,
                  fontSize: '12px',
                  padding: '2px 4px',
                  borderRadius: '2px',
                }}
              >
                {annotation.content}
              </div>
            );
          default:
            return null;
        }
      })}
      {currentTool && (
        <div
          className="absolute inset-0 cursor-crosshair"
          style={{ pointerEvents: 'auto' }}
        />
      )}
    </div>
  );
}
