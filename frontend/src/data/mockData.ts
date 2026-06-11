import type { Annotation } from '@/types/annotation'
import type { ClassRoom, Student } from '@/types/class'
import type { Exam } from '@/types/exam'
import type { GradebookRow } from '@/types/gradebook'
import type { GradingItem } from '@/types/grading'
import type { RegradeRequest } from '@/types/regrade'
import type { RubricItem } from '@/types/rubric'
import type { Submission } from '@/types/submission'

export const classes: ClassRoom[] = [
  { id: 'class-10a1', name: '10A1', grade: 'Khối 10', studentCount: 42, teacherName: 'Cô Mai Anh' },
  { id: 'class-12a1', name: '12A1', grade: 'Khối 12', studentCount: 38, teacherName: 'Cô Mai Anh' },
]

export const students: Student[] = [
  { id: 'stu-001', name: 'Nguyễn Văn A', code: '10A1-01', email: 'vana@school.edu.vn', classId: 'class-10a1' },
  { id: 'stu-002', name: 'Trần Thị B', code: '10A1-02', email: 'thib@school.edu.vn', classId: 'class-10a1' },
  { id: 'stu-003', name: 'Lê Văn Hải', code: '12A1-07', email: 'vanhai@school.edu.vn', classId: 'class-12a1' },
]

export const exams: Exam[] = [
  { id: 'kt-15p-dai-so', title: 'Kiểm tra 15 phút Đại số', classId: 'class-10a1', date: '2026-06-08', maxScore: 10, status: 'grading' },
  { id: 'kt-ham-so-12', title: 'Kiểm tra Hàm số lớp 12', classId: 'class-12a1', date: '2026-06-02', maxScore: 10, status: 'published' },
]

export const rubricItems: RubricItem[] = [
  { id: 'rb-1', question: 'Câu 1a', criteria: 'Chuyển vế và đổi dấu đúng khi giải phương trình bậc nhất.', maxScore: 2, deduction: 'Sai dấu trừ 0.5 đến 1 điểm tùy mức độ.', confidence: 98 },
  { id: 'rb-2', question: 'Câu 1b', criteria: 'Nêu đầy đủ điều kiện xác định trước khi biến đổi phân thức.', maxScore: 2, deduction: 'Thiếu điều kiện xác định trừ 0.75 điểm.', confidence: 85 },
  { id: 'rb-3', question: 'Câu 2', criteria: 'Áp dụng đúng hằng đẳng thức đáng nhớ để rút gọn biểu thức.', maxScore: 3, deduction: 'Nhầm công thức trừ 1 đến 1.5 điểm.', confidence: 62 },
  { id: 'rb-4', question: 'Câu 3', criteria: 'Trình bày lập luận và kết luận nghiệm rõ ràng.', maxScore: 3, deduction: 'Thiếu kết luận trừ 0.5 điểm.', confidence: 45 },
]

export const submissions: Submission[] = [
  { id: 'sub-001', studentId: 'stu-001', examId: 'kt-15p-dai-so', filename: 'nguyen-van-a.pdf', status: 'ocr', progress: 72, ocrConfidence: 86 },
  { id: 'sub-002', studentId: 'stu-002', examId: 'kt-15p-dai-so', filename: 'tran-thi-b.jpg', status: 'blurry', progress: 35, ocrConfidence: 45 },
  { id: 'sub-003', studentId: 'stu-003', examId: 'kt-ham-so-12', filename: 'le-van-hai.png', status: 'approved', progress: 100, ocrConfidence: 98 },
]

export const annotations: Annotation[] = [
  { id: 'ann-1', kind: 'error', x: 18, y: 28, width: 28, height: 10, title: 'Sai dấu khi chuyển vế', explanation: 'Học sinh chuyển -3 sang vế phải nhưng chưa đổi thành +3.', question: 'Câu 1a', suggestedDeduction: 0.75, confidence: 98, rubricItemId: 'rb-1' },
  { id: 'ann-2', kind: 'uncertain', x: 52, y: 45, width: 22, height: 12, title: 'Thiếu điều kiện xác định', explanation: 'Chưa thấy điều kiện x khác 2 trước khi rút gọn phân thức.', question: 'Câu 1b', suggestedDeduction: 0.75, confidence: 62, rubricItemId: 'rb-2' },
  { id: 'ann-3', kind: 'correct', x: 28, y: 64, width: 34, height: 9, title: 'Bước biến đổi đúng', explanation: 'Khai triển và nhóm hạng tử đúng theo lời giải mẫu.', question: 'Câu 2', suggestedDeduction: 0, confidence: 85, rubricItemId: 'rb-3' },
  { id: 'ann-4', kind: 'error', x: 55, y: 74, width: 25, height: 8, title: 'Nhầm hằng đẳng thức đáng nhớ', explanation: 'Dòng này dùng (a-b)^2 nhưng thiếu hạng tử -2ab.', question: 'Câu 2', suggestedDeduction: 1.25, confidence: 45, rubricItemId: 'rb-3' },
]

export const gradingItems: GradingItem[] = [
  { id: 'gr-1', rubricItemId: 'rb-1', question: 'Câu 1a', aiScore: 1.25, teacherScore: 1.25, maxScore: 2, confidence: 98, feedback: 'Cần chú ý đổi dấu khi chuyển vế.', status: 'pending' },
  { id: 'gr-2', rubricItemId: 'rb-2', question: 'Câu 1b', aiScore: 1.25, teacherScore: 1.25, maxScore: 2, confidence: 62, feedback: 'Thiếu điều kiện xác định của phân thức.', status: 'needs_review' },
  { id: 'gr-3', rubricItemId: 'rb-3', question: 'Câu 2', aiScore: 1.75, teacherScore: 1.75, maxScore: 3, confidence: 45, feedback: 'Có nhầm lẫn ở hằng đẳng thức, cần kiểm tra lại.', status: 'needs_review' },
  { id: 'gr-4', rubricItemId: 'rb-4', question: 'Câu 3', aiScore: 2.5, teacherScore: 2.5, maxScore: 3, confidence: 85, feedback: 'Lập luận ổn, kết luận nghiệm cần rõ hơn.', status: 'approved' },
]

export const gradebookRows: GradebookRow[] = [
  { studentId: 'stu-001', studentName: 'Nguyễn Văn A', scores: [{ examId: 'kt-15p-dai-so', finalScore: 6.75, aiScore: 6.75, teacherDelta: 0, published: false }] },
  { studentId: 'stu-002', studentName: 'Trần Thị B', scores: [{ examId: 'kt-15p-dai-so', finalScore: 0, aiScore: 0, teacherDelta: 0, published: false }] },
  { studentId: 'stu-003', studentName: 'Lê Văn Hải', scores: [{ examId: 'kt-ham-so-12', finalScore: 8.5, aiScore: 8.0, teacherDelta: 0.5, published: true }] },
]

export const commonMistakes = [
  { name: 'Sai dấu khi chuyển vế', percent: 42, topic: 'Phương trình bậc nhất', recommendation: 'Ôn lại quy tắc chuyển vế qua ví dụ ngắn.' },
  { name: 'Thiếu điều kiện xác định', percent: 31, topic: 'Phân thức đại số', recommendation: 'Luyện bước đặt điều kiện trước khi biến đổi.' },
  { name: 'Nhầm hằng đẳng thức đáng nhớ', percent: 28, topic: 'Biến đổi biểu thức', recommendation: 'Tạo bài tập nhận diện công thức trước khi khai triển.' },
]

export const regradeRequests: RegradeRequest[] = [
  { id: 'rg-001', studentName: 'Nguyễn Văn A', examTitle: 'Kiểm tra 15 phút Đại số', question: 'Câu 1b', currentScore: 1.25, reason: 'Em có ghi điều kiện ở mép phải trang, mong cô xem lại.', status: 'pending' },
  { id: 'rg-002', studentName: 'Lê Văn Hải', examTitle: 'Kiểm tra Hàm số lớp 12', question: 'Câu 3', currentScore: 2.5, reason: 'Em dùng cách giải khác với đáp án mẫu.', status: 'replied', teacherResponse: 'Cô đã kiểm tra và giữ nguyên điểm vì thiếu kết luận.' },
]

export const recentGrades = [
  { student: 'Nguyễn Văn A', exam: 'Kiểm tra 15 phút Đại số', score: 6.75, confidence: 85, status: 'Chờ duyệt' },
  { student: 'Lê Văn Hải', exam: 'Kiểm tra Hàm số lớp 12', score: 8.5, confidence: 98, status: 'Đã duyệt' },
  { student: 'Trần Thị B', exam: 'Kiểm tra 15 phút Đại số', score: 0, confidence: 45, status: 'Cần chấm lại' },
]
