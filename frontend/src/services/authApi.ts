import type { User } from '@/types/auth'

export async function loginMock(email: string): Promise<User> {
  return { id: 'teacher-001', name: 'Cô Mai Anh', email, role: 'teacher' }
}
