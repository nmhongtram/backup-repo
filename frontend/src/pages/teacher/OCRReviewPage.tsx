import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { examService, submissionService } from '@/services';
import type { Exam, Submission } from '@/types';

export function OCRReviewPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState('');
  const [ocrText, setOCRText] = useState('');
  const [ocrConfidence, setOCRConfidence] = useState<number | null>(null);
  const [liveStage, setLiveStage] = useState<string | null>(null);

  const selectedSubmission = submissions.find((item) => item.id === selectedSubmissionId) || null;

  useEffect(() => {
    async function load() {
      const examData = await examService.getAll();
      setExams(examData);
      if (examData[0]?.id) {
        await handleExamChange(examData[0].id, examData);
      }
    }

    void load();
  }, []);

  useEffect(() => {
    if (!selectedSubmissionId) return undefined;
    return submissionService.watchStatus(selectedSubmissionId, async (snapshot) => {
      setLiveStage(snapshot.stage || null);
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
              }
            : item,
        ),
      );
      if (['graded', 'needs_review', 'hold'].includes(snapshot.status)) {
        const [updatedSubmission, ocr] = await Promise.all([
          submissionService.getById(snapshot.submissionId),
          submissionService.getOCRText(snapshot.submissionId),
        ]);
        setSubmissions((current) => current.map((item) => (item.id === updatedSubmission.id ? updatedSubmission : item)));
        setOCRText(ocr.text);
        setOCRConfidence(ocr.confidence);
      }
    });
  }, [selectedSubmissionId]);

  async function handleExamChange(examId: string, examSource = exams) {
    setSelectedExamId(examId);
    const submissionData = examId ? await submissionService.getAll(examId) : [];
    setSubmissions(submissionData);
    const nextSubmissionId = submissionData[0]?.id || '';
    setSelectedSubmissionId(nextSubmissionId);
    if (nextSubmissionId) {
      await handleSubmissionChange(nextSubmissionId, submissionData);
    } else {
      setOCRText('');
      setOCRConfidence(null);
    }
    if (!examSource.find((item) => item.id === examId)) {
      setExams(examSource);
    }
  }

  async function handleSubmissionChange(submissionId: string, source = submissions) {
    setSelectedSubmissionId(submissionId);
    const submission = source.find((item) => item.id === submissionId);
    if (!submission) {
      setOCRText('');
      setOCRConfidence(null);
      return;
    }
    const ocr = await submissionService.getOCRText(submission.id);
    setOCRText(ocr.text);
    setOCRConfidence(ocr.confidence);
    setLiveStage(submission.processing?.stage || null);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Duyet ket qua OCR</h1>
        {selectedSubmission && (
          <p className="mt-2 text-sm text-slate-600">
            Trang thai hien tai: {selectedSubmission.status}
            {liveStage ? ` • stage ${liveStage}` : ''}
          </p>
        )}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <select
            value={selectedExamId}
            onChange={(event) => void handleExamChange(event.target.value)}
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
            value={selectedSubmissionId}
            onChange={(event) => void handleSubmissionChange(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-3"
            disabled={!selectedExamId}
          >
            <option value="">Chon submission</option>
            {submissions.map((submission) => (
              <option key={submission.id} value={submission.id}>
                {submission.studentName || submission.id}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Anh bai lam</h2>
            {selectedSubmission && (
              <Link
                to={ROUTES.GRADING_EDITOR.replace(':submissionId', selectedSubmission.id)}
                className="text-sm font-medium text-slate-950 underline underline-offset-4"
              >
                Mo man hinh cham
              </Link>
            )}
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl bg-slate-100">
            {selectedSubmission?.images[0] ? (
              <img src={selectedSubmission.images[0]} alt="Submission" className="h-full w-full object-contain" />
            ) : (
              <div className="flex aspect-[3/4] items-center justify-center text-sm text-slate-400">Chua co anh preview</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Van ban OCR</h2>
            {ocrConfidence !== null && (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                Do tin cay {(ocrConfidence * 100).toFixed(0)}%
              </span>
            )}
          </div>
          <div className="mt-4 min-h-96 rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-700 whitespace-pre-wrap">
            {ocrText || 'Chon submission de xem ket qua OCR.'}
          </div>
        </div>
      </div>
    </div>
  );
}
