import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { classService, examService, rubricService } from '@/services';
import { useToast } from '@/hooks/useToast';
import type { Class, Rubric } from '@/types';

export function CreateTestPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [classes, setClasses] = useState<Class[]>([]);
  const [rubrics, setRubrics] = useState<Rubric[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    classId: '',
    rubricId: '',
    rubricTitle: '',
    rubricText: '',
    maxScore: 10,
    duration: 45,
  });

  useEffect(() => {
    async function load() {
      const [classData, rubricData] = await Promise.all([classService.getAll(), rubricService.getAll()]);
      setClasses(classData);
      setRubrics(rubricData);
      setForm((current) => ({
        ...current,
        classId: current.classId || classData[0]?.id || '',
        rubricId: current.rubricId || '',
      }));
    }

    void load();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      let rubricId = form.rubricId;
      const selectedClass = classes.find((item) => item.id === form.classId);
      if (!rubricId) {
        const parsed = form.rubricText.trim()
          ? await rubricService.parseFromText(form.rubricText)
          : {
              criteria: [{ order: 1, content: 'Tong bai', maxScore: form.maxScore, levels: [] }],
            };
        const createdRubric = await rubricService.create({
          title: form.rubricTitle || `Rubric ${form.title}`,
          subject: selectedClass?.subject || 'Toan',
          grade: selectedClass?.grade || 10,
          criteria: parsed.criteria.map((criterion) => ({
            order: criterion.order ?? 1,
            content: criterion.content,
            maxScore: criterion.maxScore,
            levels: criterion.levels ?? [],
          })),
        });
        rubricId = createdRubric.id;
      }

      await examService.create({
        title: form.title,
        classId: form.classId,
        rubricId,
        maxScore: Number(form.maxScore),
        duration: Number(form.duration),
      });
      addToast('Da tao bai kiem tra', 'success');
      navigate(ROUTES.UPLOAD_SUBMISSIONS);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the tao bai kiem tra';
      addToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="p-6">
      <div className="max-w-4xl rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Tao bai kiem tra</h1>
        <p className="mt-2 text-sm text-slate-600">Chon lop, gan rubric co san hoac nhap rubric text de tao nhanh mot assessment.</p>

        <form className="mt-6 space-y-5" onSubmit={(event) => void handleSubmit(event)}>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Tieu de</label>
              <input
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                placeholder="Kiem tra chuong 3"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Lop hoc</label>
              <select
                value={form.classId}
                onChange={(event) => setForm((current) => ({ ...current, classId: event.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                required
              >
                <option value="">Chon lop</option>
                {classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.subject}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Tong diem</label>
              <input
                type="number"
                min={1}
                step="0.5"
                value={form.maxScore}
                onChange={(event) => setForm((current) => ({ ...current, maxScore: Number(event.target.value) }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Thoi gian (phut)</label>
              <input
                type="number"
                min={1}
                value={form.duration}
                onChange={(event) => setForm((current) => ({ ...current, duration: Number(event.target.value) }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h2 className="text-lg font-semibold text-slate-900">Rubric</h2>
            <p className="mt-1 text-sm text-slate-500">Neu chon rubric co san, phan text ben duoi se bo qua.</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <select
                value={form.rubricId}
                onChange={(event) => setForm((current) => ({ ...current, rubricId: event.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
              >
                <option value="">Tao rubric moi</option>
                {rubrics.map((rubric) => (
                  <option key={rubric.id} value={rubric.id}>
                    {rubric.title} ({rubric.totalScore} diem)
                  </option>
                ))}
              </select>
              <input
                value={form.rubricTitle}
                onChange={(event) => setForm((current) => ({ ...current, rubricTitle: event.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3"
                placeholder="Ten rubric moi"
                disabled={Boolean(form.rubricId)}
              />
            </div>
            <textarea
              value={form.rubricText}
              onChange={(event) => setForm((current) => ({ ...current, rubricText: event.target.value }))}
              className="mt-4 min-h-48 w-full rounded-xl border border-slate-200 px-4 py-3"
              placeholder="Nhap rubric text de backend parse. Moi dong co the la mot tieu chi."
              disabled={Boolean(form.rubricId)}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !form.classId}
            className="rounded-xl bg-slate-950 px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Dang tao...' : 'Tao bai kiem tra'}
          </button>
        </form>
      </div>
    </div>
  );
}
