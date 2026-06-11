import { submissions } from '@/data/mockData'

export function useUploadProgress() {
  const total = submissions.length
  const completed = submissions.filter((submission) => submission.progress === 100).length
  return { submissions, total, completed, percent: Math.round((completed / total) * 100) }
}
