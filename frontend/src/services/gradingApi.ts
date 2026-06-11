import { annotations, gradingItems, rubricItems, submissions } from '@/data/mockData'

export async function getGradingWorkspace() {
  return { annotations, gradingItems, rubricItems, submissions }
}
