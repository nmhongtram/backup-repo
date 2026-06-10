interface FeedbackEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function FeedbackEditor({ value, onChange, placeholder }: FeedbackEditorProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Nhận xét chung</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-gray-300 rounded-md resize-none"
        rows={4}
      />
    </div>
  );
}
