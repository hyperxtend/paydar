import { Button } from '@mui/material'

const INSTRUCTIONS = [
  { icon: '📱', title: 'Get an authenticator app', body: 'Install Google Authenticator, Authy, or 1Password on your phone.' },
  { icon: '🔍', title: 'Scan the QR code',         body: "We'll show you a QR code to link your account." },
  { icon: '✅', title: 'Verify the code',          body: 'Enter the 6-digit code from the app to confirm setup.' },
]

export default function IntroStep({ onStart, isPending }: { onStart: () => void; isPending: boolean }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
      <div className="flex items-start gap-4">
        {INSTRUCTIONS.map(({ icon, title, body }) => (
          <div key={title} className="flex-1 text-center">
            <div className="text-2xl mb-2">{icon}</div>
            <p className="text-xs font-semibold text-gray-800">{title}</p>
            <p className="text-xs text-gray-500 mt-1">{body}</p>
          </div>
        ))}
      </div>

      <Button variant="contained" color="secondary" fullWidth onClick={onStart} disabled={isPending}>
        {isPending ? 'Generating QR code…' : 'Set up MFA'}
      </Button>
    </div>
  )
}
