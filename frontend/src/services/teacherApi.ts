import { classes, exams, students } from '@/data/mockData'

export async function getTeacherOverview() {
  return { classes, exams, students }
}
