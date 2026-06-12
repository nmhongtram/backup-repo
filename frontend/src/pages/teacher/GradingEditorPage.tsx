import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { examService, gradingService, submissionService } from '@/services';
import { useToast } from '@/hooks/useToast';
import type { ExamDetail, Grading, GradingScore, SubmissionWithGrade } from '@/types';

export function GradingEditorPage() {
  const { submissionId = '' } = useParams();
  const { addToast } = useToast();
  const [submission, setSubmission] = useState<SubmissionWithGrade | null>(null);
  const [exam, setExam] = useState<ExamDetail | null>(null);
  const [grading, setGrading] = useState<Grading | null>(null);
  const [scores, setScores] = useState<GradingScore[]>([]);
  const [overallFeedback, setOverallFeedback] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [liveStage, setLiveStage] = useState<string | null>(null);

  const totalScore = useMemo(() => scores.reduce((sum, item) => sum + Number(item.score || 0), 0), [scores]);
  const criteria = useMemo(
    () =>
      exam?.rubric?.criteria?.length
        ? exam.rubric.criteria
        : scores.map((score, index) => ({
            id: score.criteriaId,
            content: score.criteriaId,
            maxScore: score.maxScore || 0,
            order: index + 1,
            levels: [],
          })),
    [exam, scores],
  );

  useEffect(() => {
    async function load() {
      if (!submissionId) return;
      const submissionData = await submissionService.getById(submissionId);
      setSubmission(submissionData);
      setLiveStage(submissionData.processing?.stage || null);
      const [gradingData, examData] = await Promise.all([
        gradingService.getBySubmission(submissionId),
        examService.getById(submissionData.examId),
      ]);
      setGrading(gradingData);
      setScores(gradingData.scores);
      setOverallFeedback(gradingData.overallFeedback || '');
      setExam(examData);
    }

    void load();
  }, [submissionId]);

  useEffect(() => {
    if (!submissionId) return undefined;
    return submissionService.watchStatus(submissionId, async (snapshot) => {
      setLiveStage(snapshot.stage || null);
      setSubmission((current) =>
        current
          ? {
              ...current,
              status: snapshot.status,
              reviewDecision: snapshot.reviewDecision,
              confidence: snapshot.ocrConfidence ?? current.confidence,
              processing: {
                ...(current.processing || {}),
                queueState: snapshot.queueState,
                stage: snapshot.stage,
                attempts: snapshot.attempts,
                lastError: snapshot.lastError,
                updatedAt: snapshot.updatedAt,
              },
            }
          : current,
      );
      if (['graded', 'needs_review', 'hold'].includes(snapshot.status)) {
        const [submissionData, gradingData] = await Promise.all([
          submissionService.getById(submissionId),
          gradingService.getBySubmission(submissionId),
        ]);
        setSubmission(submissionData);
        setGrading(gradingData);
        setScores(gradingData.scores);
        setOverallFeedback(gradingData.overallFeedback || '');
      }
    });
  }, [submissionId]);

  function updateScore(criteriaId: string, nextScore: number) {
    setScores((current) =>
      current.map((item) => (item.criteriaId === criteriaId ? { ...item, score: Number(nextScore) } : item)),
    );
  }

  async function saveGrading(status: Grading['status']) {
    if (!grading) return;
    setIsSaving(true);
    try {
      const updated = await gradingService.update(grading.id, {
        scores,
        overallFeedback,
        status,
      });
      setGrading(updated);
      setScores(updated.scores);
      setOverallFeedback(updated.overallFeedback || '');
      addToast('Da luu ket qua cham', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the luu bai cham';
      addToast(message, 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function finalizeGrading() {
    if (!grading) return;
    setIsSaving(true);
    try {
      await gradingService.update(grading.id, { scores, overallFeedback, status: 'teacher_reviewed' });
      const updated = await gradingService.finalize(grading.id);
      setGrading(updated);
      addToast('Da finalize bai cham', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the finalize bai cham';
      addToast(message, 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function rerunAI() {
    if (!submissionId) return;
    setIsSaving(true);
    try {
      await gradingService.requestAIRegrade(submissionId);
      addToast('Da dua bai vao hang doi AI regrade', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the AI regrade';
      addToast(message, 'error');
    } finally {
      setIsSaving(false);
    }
  }

  if (!submission || !grading || !exam) {
    return <div className="p-6">Dang tai bai cham...</div>;
  }

  return (
    <div className="p-6 grid gap-6 xl:grid-cols-[1fr_0.9fr]">
      <div className="space-y-6">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-950">Cham diem {submission.studentName || submission.id}</h1>
          <p className="mt-2 text-sm text-slate-600">
            Submission {submission.id} • confidence {submission.confidence ? `${Math.round(submission.confidence * 100)}%` : 'N/A'}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Trang thai {submission.status}
            {liveStage ? ` • stage ${liveStage}` : ''}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Anh bai lam</h2>
          <div className="mt-4 space-y-4">
            {submission.images.length === 0 ? (
              <div className="rounded-2xl bg-slate-100 p-8 text-sm text-slate-500">Chua co anh.</div>
            ) : (
              submission.images.map((image, index) => (
                <img key={image} src={image} alt={`Submission page ${index + 1}`} className="w-full rounded-2xl border border-slate-200" />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Rubric va diem</h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-600">
              {grading.status}
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {criteria.map((criterion) => {
              const current = scores.find((item) => item.criteriaId === criterion.id);
              return (
                <div key={criterion.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-slate-900">{criterion.content}</p>
                      <p className="text-sm text-slate-500">Toi da {criterion.maxScore} diem</p>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={criterion.maxScore}
                      step="0.25"
                      value={current?.score ?? 0}
                      onChange={(event) => updateScore(criterion.id, Number(event.target.value))}
                      className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-right"
                    />
                  </div>
                  {current?.feedback && <p className="mt-3 text-sm text-slate-600">{current.feedback}</p>}
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center justify-between text-lg font-semibold text-slate-950">
              <span>Tong diem</span>
              <span>
                {totalScore}/{grading.maxScore}
              </span>
            </div>
            <textarea
              value={overallFeedback}
              onChange={(event) => setOverallFeedback(event.target.value)}
              className="mt-4 min-h-32 w-full rounded-xl border border-slate-200 px-4 py-3"
              placeholder="Nhan xet tong quat..."
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void saveGrading('teacher_reviewed')}
              disabled={isSaving}
              className="rounded-xl border border-slate-200 px-4 py-3 font-medium text-slate-900 disabled:opacity-60"
            >
              Luu tam
            </button>
            <button
              type="button"
              onClick={() => void finalizeGrading()}
              disabled={isSaving}
              className="rounded-xl bg-slate-950 px-4 py-3 font-medium text-white disabled:opacity-60"
            >
              Finalize
            </button>
            <button
              type="button"
              onClick={() => void rerunAI()}
              disabled={isSaving}
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-medium text-amber-700 disabled:opacity-60"
            >
              AI cham lai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
