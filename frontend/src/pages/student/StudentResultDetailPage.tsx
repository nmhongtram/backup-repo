import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { gradebookService, gradingService, submissionService } from '@/services';
import type { GradebookEntry, Grading, SubmissionWithGrade } from '@/types';

export function StudentResultDetailPage() {
  const { gradeId = '' } = useParams();
  const [entry, setEntry] = useState<GradebookEntry | null>(null);
  const [grading, setGrading] = useState<Grading | null>(null);
  const [submission, setSubmission] = useState<SubmissionWithGrade | null>(null);

  useEffect(() => {
    async function load() {
      const myGradebook = await gradebookService.getMyGrades();
      const matchedEntry = myGradebook.entries.find((item) => item.grading?.id === gradeId) || null;
      setEntry(matchedEntry);
      if (!matchedEntry || !matchedEntry.grading?.id) return;
      const [gradingData, submissionData] = await Promise.all([
        gradingService.getById(matchedEntry.grading.id),
        submissionService.getById(matchedEntry.id),
      ]);
      setGrading(gradingData);
      setSubmission(submissionData);
    }

    void load();
  }, [gradeId]);

  if (!entry || !grading || !submission) {
    return <div className="p-6">Dang tai chi tiet ket qua...</div>;
  }

  return (
    <div className="p-6 grid gap-6 xl:grid-cols-[1fr_0.9fr]">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">{entry.examTitle}</h1>
        <div className="mt-4 space-y-4">
          {submission.images.length === 0 ? (
            <div className="rounded-2xl bg-slate-100 p-8 text-sm text-slate-500">Chua co anh bai lam.</div>
          ) : (
            submission.images.map((image, index) => (
              <img key={image} src={image} alt={`Submission page ${index + 1}`} className="w-full rounded-2xl border border-slate-200" />
            ))
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Chi tiet diem</h2>
            <span className="text-lg font-semibold text-slate-950">
              {entry.score}/{entry.maxScore}
            </span>
          </div>
          <div className="mt-5 space-y-3">
            {grading.scores.map((score) => (
              <div key={score.criteriaId} className="rounded-xl bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-medium text-slate-900">{score.criteriaId}</span>
                  <span className="text-sm font-semibold text-slate-700">{score.score}</span>
                </div>
                {score.feedback && <p className="mt-2 text-sm text-slate-500">{score.feedback}</p>}
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-900">Nhan xet</p>
            <p className="mt-2 text-sm leading-7 text-slate-600">{grading.overallFeedback || 'Chua co nhan xet bo sung.'}</p>
          </div>
        </div>

        <Link
          to={ROUTES.REGRADE_REQUEST}
          className="inline-flex rounded-xl bg-slate-950 px-4 py-3 font-medium text-white"
        >
          Gui yeu cau phuc khao
        </Link>
      </div>
    </div>
  );
}
