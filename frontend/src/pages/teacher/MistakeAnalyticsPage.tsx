import { useEffect, useMemo, useState } from 'react';
import { examService, gradebookService } from '@/services';
import type { Exam, GradebookEntry } from '@/types';

export function MistakeAnalyticsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [entries, setEntries] = useState<GradebookEntry[]>([]);

  useEffect(() => {
    async function load() {
      const examData = await examService.getAll();
      setExams(examData);
      if (examData[0]?.id) {
        setSelectedExamId(examData[0].id);
        setEntries(await gradebookService.getExamEntries(examData[0].id));
      }
    }

    void load();
  }, []);

  async function handleExamChange(examId: string) {
    setSelectedExamId(examId);
    setEntries(examId ? await gradebookService.getExamEntries(examId) : []);
  }

  const analytics = useMemo(() => {
    const selectedExam = exams.find((item) => item.id === selectedExamId);
    if (!selectedExam || entries.length === 0) return [];
    const byCriteria = new Map<string, { label: string; lostPoints: number; count: number }>();
    entries.forEach((entry) => {
      entry.grading?.scores.forEach((score) => {
        const lost = Math.max(0, (score.maxScore ?? 0) - score.score);
        const current = byCriteria.get(score.criteriaId) || { label: score.criteriaId, lostPoints: 0, count: 0 };
        current.lostPoints += lost;
        current.count += 1;
        byCriteria.set(score.criteriaId, current);
      });
    });
    return Array.from(byCriteria.values()).sort((a, b) => b.lostPoints - a.lostPoints);
  }, [entries, exams, selectedExamId]);

  return (
    <div className="p-6 space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Phan tich loi sai</h1>
        <p className="mt-2 text-sm text-slate-600">Thong ke muc bi tru diem theo criteria cua bai kiem tra da chon.</p>
        <select
          value={selectedExamId}
          onChange={(event) => void handleExamChange(event.target.value)}
          className="mt-4 w-full max-w-md rounded-xl border border-slate-200 px-4 py-3"
        >
          <option value="">Chon bai kiem tra</option>
          {exams.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Criteria bi mat diem nhieu nhat</h2>
          <div className="mt-4 space-y-3">
            {analytics.length === 0 ? (
              <p className="text-sm text-slate-500">Chua du du lieu de phan tich.</p>
            ) : (
              analytics.map((item) => (
                <div key={item.label} className="rounded-xl bg-slate-50 px-4 py-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium text-slate-900">{item.label}</span>
                    <span className="text-sm font-semibold text-rose-600">{item.lostPoints.toFixed(2)} diem mat</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{item.count} bai co anh huong</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Phan bo diem</h2>
          <div className="mt-4 space-y-3">
            {entries.length === 0 ? (
              <p className="text-sm text-slate-500">Chua co bai da cham.</p>
            ) : (
              entries.map((entry) => (
                <div key={entry.id} className="rounded-xl bg-slate-50 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-900">{entry.studentName}</span>
                    <span className="text-sm font-semibold text-slate-700">
                      {entry.score}/{entry.maxScore}
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-sky-600" style={{ width: `${Math.max(4, entry.percentage)}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
