import { useEffect, useState } from 'react';
import { FileDropzone } from '@/components/upload';
import { classService, examService, submissionService } from '@/services';
import { useToast } from '@/hooks/useToast';
import type { Exam, StudentInClass, Submission } from '@/types';

function statusLabel(submission: Submission) {
  const stage = submission.processing?.stage;
  if (submission.status === 'queued' && stage === 'queued') return 'Dang xep hang';
  if (submission.status === 'processing' && stage === 'ocr') return 'Dang OCR';
  if (submission.status === 'processing' && stage === 'routing') return 'Dang confidence routing';
  if (submission.status === 'needs_review') return 'Can giao vien xem lai';
  if (submission.status === 'hold') return 'Tam giu do confidence thap';
  if (submission.status === 'failed') return 'Xu ly that bai';
  if (submission.status === 'graded' && submission.reviewDecision === 'auto_approved') return 'Da auto approve';
  if (submission.status === 'graded') return 'Da co ket qua';
  return submission.status;
}

export function UploadSubmissionsPage() {
  const { addToast } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [students, setStudents] = useState<StudentInClass[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    async function load() {
      const examData = await examService.getAll();
      setExams(examData);
      if (examData[0]?.id) {
        await selectExam(examData[0].id, examData);
      }
    }

    void load();
  }, []);

  useEffect(() => {
    const unsubscribers = submissions
      .filter((submission) => ['queued', 'processing'].includes(submission.status))
      .map((submission) =>
        submissionService.watchStatus(submission.id, (snapshot) => {
          setSubmissions((current) =>
            current.map((item) =>
              item.id === snapshot.submissionId
                ? {
                    ...item,
                    status: snapshot.status,
                    reviewDecision: snapshot.reviewDecision,
                    confidence: snapshot.ocrConfidence ?? item.confidence,
                    processing: {
                      ...(item.processing || {}),
                      queueState: snapshot.queueState,
                      stage: snapshot.stage,
                      attempts: snapshot.attempts,
                      lastError: snapshot.lastError,
                      updatedAt: snapshot.updatedAt,
                    },
                    updatedAt: snapshot.updatedAt || item.updatedAt,
                  }
                : item,
            ),
          );
        }),
      );

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [submissions.map((submission) => `${submission.id}:${submission.status}`).join('|')]);

  async function selectExam(examId: string, source = exams) {
    setSelectedExamId(examId);
    setSelectedStudentId('');
    const exam = source.find((item) => item.id === examId);
    if (!exam) {
      setStudents([]);
      setSubmissions([]);
      return;
    }
    const [studentData, submissionData] = await Promise.all([
      classService.getStudents(exam.classId),
      submissionService.getAll(examId),
    ]);
    setStudents(studentData);
    setSubmissions(submissionData);
  }

  async function handleUpload() {
    if (!selectedExamId || !selectedStudentId || selectedFiles.length === 0) return;
    setIsUploading(true);
    try {
      const created = await submissionService.upload({
        examId: selectedExamId,
        studentId: selectedStudentId,
        images: selectedFiles,
      });
      setSelectedFiles([]);
      addToast('Tai bai thanh cong, he thong dang OCR va cham tu dong', 'success');
      setSubmissions((current) => [created, ...current]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the tai bai';
      addToast(message, 'error');
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Tai len bai lam</h1>
        <p className="mt-2 text-sm text-slate-600">Submission moi se di qua queue OCR, grading va confidence routing ngay sau khi upload.</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <select
            value={selectedExamId}
            onChange={(event) => void selectExam(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-3"
          >
            <option value="">Chon bai kiem tra</option>
            {exams.map((exam) => (
              <option key={exam.id} value={exam.id}>
                {exam.title}
              </option>
            ))}
          </select>
          <select
            value={selectedStudentId}
            onChange={(event) => setSelectedStudentId(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-3"
            disabled={!selectedExamId}
          >
            <option value="">Chon hoc sinh</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-6">
          <FileDropzone onFilesSelected={setSelectedFiles} />
        </div>

        {selectedFiles.length > 0 && (
          <div className="mt-4 rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-900">Da chon {selectedFiles.length} file</p>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              {selectedFiles.map((file) => (
                <p key={file.name}>{file.name}</p>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => void handleUpload()}
          disabled={!selectedExamId || !selectedStudentId || selectedFiles.length === 0 || isUploading}
          className="mt-6 rounded-xl bg-slate-950 px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? 'Dang tai...' : 'Tai len va khoi dong OCR'}
        </button>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-950">Submission da tai</h2>
        <div className="mt-4 space-y-3">
          {submissions.length === 0 ? (
            <p className="text-sm text-slate-500">Chua co submission nao cho bai kiem tra nay.</p>
          ) : (
            submissions.map((submission) => (
              <div key={submission.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-medium text-slate-900">{submission.studentName || 'Chua gan hoc sinh'}</p>
                  <p className="text-sm text-slate-500">
                    {submission.images.length} tep • {statusLabel(submission)}
                  </p>
                  {submission.processing?.lastError && (
                    <p className="text-xs text-rose-600">{submission.processing.lastError}</p>
                  )}
                </div>
                <span className="text-xs text-slate-500">{new Date(submission.createdAt).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
