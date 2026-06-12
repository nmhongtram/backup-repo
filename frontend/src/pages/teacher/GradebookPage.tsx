import { useEffect, useState } from 'react';
import { examService, gradebookService } from '@/services';
import { useToast } from '@/hooks/useToast';
import type { Exam, GradebookEntry, GradebookSummary } from '@/types';

export function GradebookPage() {
  const { addToast } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [entries, setEntries] = useState<GradebookEntry[]>([]);
  const [summary, setSummary] = useState<GradebookSummary | null>(null);

  useEffect(() => {
    async function load() {
      const examData = await examService.getAll();
      setExams(examData);
      if (examData[0]?.id) {
        await handleExamChange(examData[0].id);
      }
    }

    void load();
  }, []);

  async function handleExamChange(examId: string) {
    setSelectedExamId(examId);
    if (!examId) {
      setEntries([]);
      setSummary(null);
      return;
    }
    const [entryData, summaryData] = await Promise.all([
      gradebookService.getExamEntries(examId),
      gradebookService.getExamSummary(examId),
    ]);
    setEntries(entryData);
    setSummary(summaryData);
  }

  async function exportExcel() {
    if (!selectedExamId) return;
    try {
      const blob = await gradebookService.exportExamGrades(selectedExamId, 'excel');
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `gradebook-${selectedExamId}.xlsx`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the xuat file';
      addToast(message, 'error');
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-950">Bang diem</h1>
            <p className="mt-2 text-sm text-slate-600">Tong hop ket qua cham theo tung bai kiem tra.</p>
          </div>
          <button
            type="button"
            onClick={() => void exportExcel()}
            disabled={!selectedExamId}
            className="rounded-xl bg-emerald-600 px-4 py-3 font-medium text-white disabled:opacity-60"
          >
            Xuat Excel
          </button>
        </div>
        <select
          value={selectedExamId}
          onChange={(event) => void handleExamChange(event.target.value)}
          className="mt-6 w-full max-w-md rounded-xl border border-slate-200 px-4 py-3"
        >
          <option value="">Chon bai kiem tra</option>
          {exams.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.title}
            </option>
          ))}
        </select>
      </div>

      {summary && (
        <div className="grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">So bai</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{summary.totalStudents}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Diem TB</p>
            <p className="mt-2 text-3xl font-semibold text-sky-700">{summary.avgScore}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Cao nhat</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-700">{summary.highestScore}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Ty le dat</p>
            <p className="mt-2 text-3xl font-semibold text-amber-600">{summary.passRate}%</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 shadow-sm overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-left text-slate-500">
            <tr>
              <th className="pb-3">Hoc sinh</th>
              <th className="pb-3">Diem</th>
              <th className="pb-3">%</th>
              <th className="pb-3">Xep loai</th>
              <th className="pb-3">Trang thai</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className="py-3 font-medium text-slate-900">{entry.studentName}</td>
                <td className="py-3 text-slate-700">
                  {entry.score}/{entry.maxScore}
                </td>
                <td className="py-3 text-slate-700">{entry.percentage}%</td>
                <td className="py-3 text-slate-700">{entry.letterGrade}</td>
                <td className="py-3 text-slate-500">{entry.grading?.status || 'pending'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {entries.length === 0 && <p className="pt-4 text-sm text-slate-500">Chon bai kiem tra de xem bang diem.</p>}
      </div>
    </div>
  );
}
