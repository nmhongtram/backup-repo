import { FormEvent, useEffect, useMemo, useState } from 'react';
import { classService } from '@/services';
import { useToast } from '@/hooks/useToast';
import type { Class, StudentInClass } from '@/types';

export function ClassesPage() {
  const { addToast } = useToast();
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [students, setStudents] = useState<StudentInClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newClass, setNewClass] = useState({ name: '', subject: 'Toan', grade: 10 });
  const [newStudent, setNewStudent] = useState({ name: '', email: '' });

  const selectedClass = useMemo(
    () => classes.find((item) => item.id === selectedClassId) || null,
    [classes, selectedClassId],
  );

  async function loadClasses(preferredClassId?: string) {
    setIsLoading(true);
    try {
      const data = await classService.getAll();
      setClasses(data);
      const nextId = preferredClassId || selectedClassId || data[0]?.id || '';
      setSelectedClassId(nextId);
      if (nextId) {
        setStudents(await classService.getStudents(nextId));
      } else {
        setStudents([]);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the tai danh sach lop';
      addToast(message, 'error');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadClasses();
  }, []);

  async function handleCreateClass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const created = await classService.create(newClass);
    addToast('Da tao lop hoc', 'success');
    setNewClass({ name: '', subject: 'Toan', grade: 10 });
    await loadClasses(created.id);
  }

  async function handleSelectClass(classId: string) {
    setSelectedClassId(classId);
    if (!classId) {
      setStudents([]);
      return;
    }
    setStudents(await classService.getStudents(classId));
  }

  async function submitStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedClassId) return;
    try {
      await classService.addStudent(selectedClassId, newStudent);
      setNewStudent({ name: '', email: '' });
      setStudents(await classService.getStudents(selectedClassId));
      await loadClasses(selectedClassId);
      addToast('Da them hoc sinh vao lop', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the them hoc sinh';
      addToast(message, 'error');
    }
  }

  async function handleRemoveStudent(studentId: string) {
    if (!selectedClassId) return;
    try {
      await classService.removeStudent(selectedClassId, studentId);
      setStudents(await classService.getStudents(selectedClassId));
      await loadClasses(selectedClassId);
      addToast('Da xoa hoc sinh khoi lop', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the xoa hoc sinh';
      addToast(message, 'error');
    }
  }

  if (isLoading) {
    return <div className="p-6">Dang tai lop hoc...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-950">Quan ly lop hoc</h1>
          <p className="mt-2 text-sm text-slate-600">Tao lop, xem si so va quan ly danh sach hoc sinh.</p>

          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-slate-500">
                <tr>
                  <th className="pb-3">Ten lop</th>
                  <th className="pb-3">Mon</th>
                  <th className="pb-3">Khoi</th>
                  <th className="pb-3">Si so</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {classes.map((item) => (
                  <tr
                    key={item.id}
                    className={`cursor-pointer ${item.id === selectedClassId ? 'bg-slate-50' : ''}`}
                    onClick={() => void handleSelectClass(item.id)}
                  >
                    <td className="py-3 font-medium text-slate-900">{item.name}</td>
                    <td className="py-3 text-slate-600">{item.subject}</td>
                    <td className="py-3 text-slate-600">{item.grade}</td>
                    <td className="py-3 text-slate-600">{item.studentCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {classes.length === 0 && <p className="pt-6 text-sm text-slate-500">Chua co lop hoc nao.</p>}
          </div>
        </div>

        <div className="space-y-6">
          <form className="rounded-2xl bg-white p-6 shadow-sm space-y-4" onSubmit={(event) => void handleCreateClass(event)}>
            <h2 className="text-lg font-semibold text-slate-950">Tao lop moi</h2>
            <input
              value={newClass.name}
              onChange={(event) => setNewClass((current) => ({ ...current, name: event.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
              placeholder="VD: 10A1"
              required
            />
            <input
              value={newClass.subject}
              onChange={(event) => setNewClass((current) => ({ ...current, subject: event.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
              placeholder="Mon hoc"
              required
            />
            <input
              type="number"
              min={1}
              max={12}
              value={newClass.grade}
              onChange={(event) => setNewClass((current) => ({ ...current, grade: Number(event.target.value) }))}
              className="w-full rounded-xl border border-slate-200 px-4 py-3"
              required
            />
            <button type="submit" className="w-full rounded-xl bg-slate-950 px-4 py-3 font-medium text-white">
              Tao lop hoc
            </button>
          </form>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-950">
              {selectedClass ? `Hoc sinh lop ${selectedClass.name}` : 'Danh sach hoc sinh'}
            </h2>
            {selectedClass ? (
              <>
                <form className="mt-4 space-y-3" onSubmit={(event) => void submitStudent(event)}>
                  <input
                    value={newStudent.name}
                    onChange={(event) => setNewStudent((current) => ({ ...current, name: event.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3"
                    placeholder="Ten hoc sinh"
                    required
                  />
                  <input
                    value={newStudent.email}
                    onChange={(event) => setNewStudent((current) => ({ ...current, email: event.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3"
                    placeholder="Email hoc sinh"
                  />
                  <button type="submit" className="w-full rounded-xl border border-slate-200 px-4 py-3 font-medium text-slate-950">
                    Them hoc sinh
                  </button>
                </form>
                <div className="mt-4 space-y-3">
                  {students.length === 0 ? (
                    <p className="text-sm text-slate-500">Lop nay chua co hoc sinh.</p>
                  ) : (
                    students.map((student) => (
                      <div key={student.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                        <div>
                          <p className="font-medium text-slate-900">{student.name}</p>
                          <p className="text-sm text-slate-500">{student.email || 'Chua co email'}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleRemoveStudent(student.id)}
                          className="text-sm font-medium text-rose-600"
                        >
                          Xoa
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Tao hoac chon mot lop de quan ly hoc sinh.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
