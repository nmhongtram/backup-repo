import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { gradebookService } from '@/services';
import type { StudentGradebook } from '@/types';

export function StudentDashboardPage() {
  const [gradebook, setGradebook] = useState<StudentGradebook | null>(null);

  useEffect(() => {
    async function load() {
      setGradebook(await gradebookService.getMyGrades());
    }

    void load();
  }, []);

  const passCount = useMemo(
    () => gradebook?.entries.filter((entry) => entry.score >= 5).length || 0,
    [gradebook],
  );

  if (!gradebook) {
    return <div className="p-6">Dang tai bang diem ca nhan...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Diem trung binh</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{gradebook.overallAverage}</p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">So bai da cham</p>
          <p className="mt-3 text-3xl font-semibold text-sky-700">{gradebook.totalExams}</p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">So bai dat</p>
          <p className="mt-3 text-3xl font-semibold text-emerald-700">{passCount}</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Ket qua cua toi</h1>
        <div className="mt-5 space-y-3">
          {gradebook.entries.length === 0 ? (
            <p className="text-sm text-slate-500">Chua co ket qua nao duoc gan cho tai khoan nay.</p>
          ) : (
            gradebook.entries.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-4">
                <div>
                  <p className="font-medium text-slate-900">{entry.examTitle}</p>
                  <p className="text-sm text-slate-500">{new Date(entry.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-slate-950">
                    {entry.score}/{entry.maxScore}
                  </p>
                  {entry.grading?.id && (
                    <Link
                      to={ROUTES.STUDENT_RESULT_DETAIL.replace(':gradeId', entry.grading.id)}
                      className="text-sm font-medium text-slate-950 underline underline-offset-4"
                    >
                      Xem chi tiet
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
