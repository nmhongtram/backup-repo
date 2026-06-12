import { useEffect, useState } from 'react';
import { regradeService } from '@/services';
import { useToast } from '@/hooks/useToast';
import type { RegradeRequest } from '@/types';

export function RegradeQueuePage() {
  const { addToast } = useToast();
  const [requests, setRequests] = useState<RegradeRequest[]>([]);
  const [teacherNote, setTeacherNote] = useState<Record<string, string>>({});

  async function load() {
    setRequests(await regradeService.getAll());
  }

  useEffect(() => {
    void load();
  }, []);

  async function approve(request: RegradeRequest) {
    try {
      await regradeService.approve(request.id, request.requestedScore, teacherNote[request.id] || '');
      addToast('Da duyet phuc khao', 'success');
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the duyet phuc khao';
      addToast(message, 'error');
    }
  }

  async function reject(request: RegradeRequest) {
    try {
      await regradeService.reject(request.id, teacherNote[request.id] || '');
      addToast('Da tu choi phuc khao', 'success');
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the tu choi phuc khao';
      addToast(message, 'error');
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Hang doi phuc khao</h1>
        <p className="mt-2 text-sm text-slate-600">Xu ly cac yeu cau dieu chinh diem do hoc sinh gui len.</p>
      </div>

      <div className="space-y-4">
        {requests.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-sm text-slate-500 shadow-sm">Chua co yeu cau phuc khao.</div>
        ) : (
          requests.map((request) => (
            <div key={request.id} className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">
                    {request.studentName} • {request.examTitle}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    {request.originalScore} → {request.requestedScore} diem
                  </p>
                  <p className="mt-2 text-sm text-slate-500">{request.description || 'Khong co mo ta bo sung.'}</p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-amber-700">
                  {request.status}
                </span>
              </div>

              <textarea
                value={teacherNote[request.id] || ''}
                onChange={(event) => setTeacherNote((current) => ({ ...current, [request.id]: event.target.value }))}
                className="mt-4 min-h-28 w-full rounded-xl border border-slate-200 px-4 py-3"
                placeholder="Ghi chu giao vien..."
              />

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void approve(request)}
                  className="rounded-xl bg-emerald-600 px-4 py-3 font-medium text-white"
                >
                  Duyet theo diem de nghi
                </button>
                <button
                  type="button"
                  onClick={() => void reject(request)}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-medium text-rose-700"
                >
                  Tu choi
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
