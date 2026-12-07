export default function DoneStep() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-10 flex flex-col items-center text-center gap-4">
      <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
        <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-gray-900">MFA is now active</h2>
      <p className="text-sm text-gray-500">
        Your account is secured. You'll be asked for a code from your
        authenticator app each time you log in.
      </p>
    </div>
  )
}
