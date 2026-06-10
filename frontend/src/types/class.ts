export interface Class {
  id: string;
  name: string;
  subject: string;
  grade: number;
  teacherId: string;
  studentCount: number;
  createdAt: string;
}

export interface CreateClassRequest {
  name: string;
  subject: string;
  grade: number;
}

export interface StudentInClass {
  id: string;
  name: string;
  email: string;
}
