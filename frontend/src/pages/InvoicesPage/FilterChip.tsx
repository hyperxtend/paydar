export default function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-navy-50 text-xs font-medium text-navy-700">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter ${label}`}
        className="h-4 w-4 rounded-full flex items-center justify-center hover:bg-navy-100"
      >
        ×
      </button>
    </span>
  )
}
