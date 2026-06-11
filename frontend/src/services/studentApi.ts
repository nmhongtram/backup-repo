import { gradebookRows, regradeRequests } from '@/data/mockData'

export async function getStudentResults() {
  return { gradebookRows, regradeRequests }
}
