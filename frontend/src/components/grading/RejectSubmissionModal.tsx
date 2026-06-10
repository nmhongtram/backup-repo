import { Modal, Button } from '../ui';

interface RejectSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  studentName: string;
}

export function RejectSubmissionModal({
  isOpen,
  onClose,
  onConfirm,
  studentName,
}: RejectSubmissionModalProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onConfirm(formData.get('reason') as string);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Từ chối bài của ${studentName}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Lý do từ chối</label>
          <textarea
            name="reason"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            rows={3}
            placeholder="Nhập lý do từ chối bài làm..."
            required
          />
        </div>
        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="danger">
            Từ chối
          </Button>
        </div>
      </form>
    </Modal>
  );
}
