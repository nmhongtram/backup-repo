export interface Student {
  id: string
  name: string
  code: string
  email: string
  classId: string
}

export interface ClassRoom {
  id: string
  name: string
  grade: string
  studentCount: number
  teacherName: string
}
