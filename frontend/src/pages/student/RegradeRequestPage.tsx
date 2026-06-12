import { FormEvent, useEffect, useMemo, useState } from 'react';
import { gradebookService, regradeService } from '@/services';
import { useToast } from '@/hooks/useToast';
import type { GradebookEntry, StudentGradebook } from '@/types';

export function RegradeRequestPage() {
  const { addToast } = useToast();
  const [gradebook, setGradebook] = useState<StudentGradebook | null>(null);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState('');
  const [requestedScore, setRequestedScore] = useState('');
  const [reason, setReason] = useState('calculation_error');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedEntry = useMemo<GradebookEntry | null>(
    () => gradebook?.entries.find((item) => item.id === selectedSubmissionId) || null,
    [gradebook, selectedSubmissionId],
  );

  useEffect(() => {
    async function load() {
      const data = await gradebookService.getMyGrades();
      setGradebook(data);
      if (data.entries[0]) {
        setSelectedSubmissionId(data.entries[0].id);
        setRequestedScore(String(data.entries[0].score));
      }
    }

    void load();
  }, []);

  useEffect(() => {
    if (selectedEntry) {
      setRequestedScore(String(selectedEntry.score));
    }
  }, [selectedEntry]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedEntry) return;
    setIsSubmitting(true);
    try {
      await regradeService.create({
        submissionId: selectedEntry.id,
        requestedScore: Number(requestedScore),
        reason: reason as 'calculation_error' | 'missed_criteria' | 'unclear_rubric' | 'other',
        description,
      });
      addToast('Da gui yeu cau phuc khao', 'success');
      setDescription('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the gui yeu cau phuc khao';
      addToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="p-6">
      <div className="max-w-3xl rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Yeu cau phuc khao</h1>
        <p className="mt-2 text-sm text-slate-600">Gui de nghi dieu chinh diem den giao vien phu trach.</p>

        <form className="mt-6 space-y-5" onSubmit={(event) => void handleSubmit(event)}>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Bai kiem tra</label>
            <select
              value={selectedSubmissionId}
              onChange={(event) => setSelectedSubmissionId(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
            >
              <option value="">Chon bai kiem tra</option>
              {gradebook?.entries.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.examTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Diem hien tai</label>
              <input
                value={selectedEntry ? `${selectedEntry.score}/${selectedEntry.maxScore}` : ''}
                readOnly
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Diem mong muon</label>
              <input
                type="number"
                step="0.25"
                value={requestedScore}
                onChange={(event) => setRequestedScore(event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Ly do</label>
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
            >
              <option value="calculation_error">Sai sot khi tinh diem</option>
              <option value="missed_criteria">Bo sot tieu chi</option>
              <option value="unclear_rubric">Rubric chua ro</option>
              <option value="other">Khac</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Mo ta chi tiet</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-36 w-full rounded-xl border border-slate-200 px-4 py-3"
              placeholder="Trinh bay ro ly do em nghi bai can duoc xem lai."
              required
            />
          </div>

          <button
            type="submit"
            disabled={!selectedEntry || isSubmitting}
            className="rounded-xl bg-slate-950 px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Dang gui...' : 'Gui yeu cau'}
          </button>
        </form>
      </div>
    </div>
  );
}
