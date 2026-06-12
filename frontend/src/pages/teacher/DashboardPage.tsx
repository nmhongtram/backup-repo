import { useEffect, useState } from 'react';
import { classService, examService, regradeService, submissionService } from '@/services';
import type { Exam } from '@/types';

interface DashboardState {
  classCount: number;
  examCount: number;
  submissionCount: number;
  pendingOCR: number;
  pendingRegrades: number;
  recentExams: Exam[];
}

const initialState: DashboardState = {
  classCount: 0,
  examCount: 0,
  submissionCount: 0,
  pendingOCR: 0,
  pendingRegrades: 0,
  recentExams: [],
};

function StatCard({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-3 text-3xl font-semibold ${tone}`}>{value}</p>
    </div>
  );
}

export function DashboardPage() {
  const [state, setState] = useState<DashboardState>(initialState);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const [classes, exams, regrades] = await Promise.all([
          classService.getAll(),
          examService.getAll(),
          regradeService.getAll('pending'),
        ]);
        const submissionGroups = await Promise.all(exams.map((exam) => submissionService.getAll(exam.id)));
        const submissions = submissionGroups.flat();
        setState({
          classCount: classes.length,
          examCount: exams.length,
          submissionCount: submissions.length,
          pendingOCR: submissions.filter((submission) => ['pending', 'processing', 'queued'].includes(submission.status)).length,
          pendingRegrades: regrades.length,
          recentExams: exams.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
        });
      } finally {
        setIsLoading(false);
      }
    }

    void load();
  }, []);

  if (isLoading) {
    return <div className="p-6">Dang tai dashboard...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-950">Tong quan van hanh</h1>
        <p className="mt-2 text-sm text-slate-600">Snapshot nhanh cua luong cham bai hien tai trong MVP.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Lop hoc" value={state.classCount} tone="text-slate-950" />
        <StatCard label="Bai kiem tra" value={state.examCount} tone="text-slate-950" />
        <StatCard label="Bai nop" value={state.submissionCount} tone="text-sky-700" />
        <StatCard label="Cho OCR / xu ly" value={state.pendingOCR} tone="text-amber-600" />
        <StatCard label="Phuc khao cho duyet" value={state.pendingRegrades} tone="text-rose-600" />
      </div>

      <div className="rounded-2xl bg-white shadow-sm">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-950">Bai kiem tra gan day</h2>
        </div>
        <div className="divide-y">
          {state.recentExams.length === 0 ? (
            <p className="px-6 py-5 text-sm text-slate-500">Chua co bai kiem tra nao.</p>
          ) : (
            state.recentExams.map((exam) => (
              <div key={exam.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="font-medium text-slate-900">{exam.title}</p>
                  <p className="text-sm text-slate-500">
                    {exam.submissionCount} bai nop • tong diem {exam.maxScore}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-600">
                  {exam.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
