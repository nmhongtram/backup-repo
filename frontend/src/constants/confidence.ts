import { ConfidenceLevel } from '@/types';

export const CONFIDENCE = {
  HIGH: 80,
  MEDIUM: 50,
  LOW: 0,
} as const;

export const CONFIDENCE_THRESHOLDS = {
  HIGH: 80,
  MEDIUM: 50,
} as const;

export function getConfidenceLevel(score: number): ConfidenceLevel {
  if (score >= CONFIDENCE_THRESHOLDS.HIGH) return 'high';
  if (score >= CONFIDENCE_THRESHOLDS.MEDIUM) return 'medium';
  return 'low';
}

export function getConfidenceColor(level: ConfidenceLevel): string {
  switch (level) {
    case 'high':
      return 'text-green-600 bg-green-100';
    case 'medium':
      return 'text-yellow-600 bg-yellow-100';
    case 'low':
      return 'text-red-600 bg-red-100';
  }
}

export function getConfidenceLabel(level: ConfidenceLevel): string {
  switch (level) {
    case 'high':
      return 'Cao';
    case 'medium':
      return 'Trung bình';
    case 'low':
      return 'Thấp';
  }
}

export const CONFIDENCE_CONFIG = {
  high: {
    label: 'Cao',
    color: 'text-green-600 bg-green-100',
    min: 80,
    description: 'Độ chính xác cao, ít cần kiểm tra',
  },
  medium: {
    label: 'Trung bình',
    color: 'text-yellow-600 bg-yellow-100',
    min: 50,
    description: 'Cần kiểm tra cẩn thận',
  },
  low: {
    label: 'Thấp',
    color: 'text-red-600 bg-red-100',
    min: 0,
    description: 'Cần xem xét kỹ lưỡng',
  },
} as const;
