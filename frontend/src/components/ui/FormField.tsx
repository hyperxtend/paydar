import type { ReactNode } from 'react'

interface Props {
  label:    ReactNode
  htmlFor:  string
  hint?:    string   // muted note beside the label, e.g. "optional"
  error?:   string
  children: ReactNode
}

/** Label + control + validation message, for the Tailwind-styled forms. */
export default function FormField({ label, htmlFor, hint, error, children }: Props) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {hint && <span className="text-gray-400 font-normal"> ({hint})</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
