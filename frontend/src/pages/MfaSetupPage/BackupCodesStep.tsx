import { useState } from 'react'
import { Alert, Button } from '@mui/material'

export default function BackupCodesStep({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const [copied, setCopied] = useState(false)

  const copyAll = () => {
    navigator.clipboard.writeText(codes.join('\n'))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <Alert severity="warning">
        <strong>Save these backup codes now.</strong> They're shown only once and can be used
        if you lose access to your authenticator app. Each code works once.
      </Alert>

      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {codes.map((code) => (
            <div key={code} className="bg-gray-50 rounded-lg px-3 py-2 font-mono text-sm text-gray-800 text-center tracking-widest">
              {code}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <Button variant="outlined" color="inherit" fullWidth onClick={copyAll}>
            {copied ? '✓ Copied!' : 'Copy all'}
          </Button>
          <Button variant="contained" color="secondary" fullWidth onClick={onDone}>
            Done →
          </Button>
        </div>
      </div>
    </>
  )
}
