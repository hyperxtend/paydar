const SIZES = {
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
}

/** Centred loading indicator; pass height or padding for the area it fills via className. */
export default function Spinner({ size = 'lg', className = '' }: { size?: keyof typeof SIZES; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={`flex items-center justify-center ${className}`}>
      <div className={`animate-spin rounded-full border-b-2 border-brand-600 ${SIZES[size]}`} />
    </div>
  )
}
