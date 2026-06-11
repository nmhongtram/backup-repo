import { gradingItems } from '@/data/mockData'

export function useGradingQueue() {
  return {
    all: gradingItems,
    pending: gradingItems.filter((item) => item.status === 'pending'),
    lowConfidence: gradingItems.filter((item) => item.confidence < 70),
    approved: gradingItems.filter((item) => item.status === 'approved'),
    needsReview: gradingItems.filter((item) => item.status === 'needs_review'),
  }
}
