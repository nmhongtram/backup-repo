import { Modal, Button, Select } from '../ui';
import type { RegradeReason } from '@/types';

interface RegradeRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { reason: RegradeReason; description: string }) => void;
  currentScore: number;
  maxScore: number;
}

export function RegradeRequestModal({
  isOpen,
  onClose,
  onSubmit,
  currentScore,
  maxScore,
}: RegradeRequestModalProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit({
      reason: formData.get('reason') as RegradeReason,
      description: formData.get('description') as string,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Yêu cầu phúc khảo">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-gray-50 rounded">
          <p className="text-sm text-gray-600">Điểm hiện tại: <span className="font-bold">{currentScore}/{maxScore}</span></p>
        </div>
        <Select
          name="reason"
          label="Lý do phúc khảo"
          options={[
            { value: 'calculation_error', label: 'Sai sót khi tính điểm' },
            { value: 'missed_criteria', label: 'Bỏ sót tiêu chí' },
            { value: 'unclear_rubric', label: 'Ma trận điểm chưa rõ ràng' },
            { value: 'other', label: 'Lý do khác' },
          ]}
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết</label>
          <textarea
            name="description"
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            rows={4}
            placeholder="Giải thích chi tiết lý do bạn muốn phúc khảo..."
            required
          />
        </div>
        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit">
            Gửi yêu cầu
          </Button>
        </div>
      </form>
    </Modal>
  );
}
