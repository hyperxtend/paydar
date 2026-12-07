const STEPS = [
  { key: 'scan',         label: 'Scan QR' },
  { key: 'confirm',      label: 'Verify' },
  { key: 'backup-codes', label: 'Save codes' },
] as const

export type EnrolStep = (typeof STEPS)[number]['key']

export default function StepIndicator({ current }: { current: EnrolStep }) {
  const currentIndex = STEPS.findIndex((s) => s.key === current)

  return (
    <div className="flex items-center gap-2 mb-6">
      {STEPS.map(({ key, label }, i) => (
        <div key={key} className="flex items-center gap-2">
          <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold
            ${i <= currentIndex ? 'bg-brand-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
            {i < currentIndex ? '✓' : i + 1}
          </div>
          <span className={`text-xs hidden sm:block ${i <= currentIndex ? 'text-brand-600 font-medium' : 'text-gray-400'}`}>
            {label}
          </span>
          {i < STEPS.length - 1 && <div className="w-6 h-px bg-gray-200" />}
        </div>
      ))}
    </div>
  )
}
