import { Button } from '@mui/material'

interface Props {
  qrCode: string   // data: URL
  secret: string
  onNext: () => void
}

export default function ScanStep({ qrCode, secret, onNext }: Props) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
      <p className="text-sm text-gray-600">
        Scan this QR code with your authenticator app. If you can't scan it,
        enter the key manually.
      </p>

      <div className="flex justify-center">
        <img src={qrCode} alt="MFA QR code" className="w-48 h-48 rounded-lg border border-gray-200" />
      </div>

      <div className="bg-gray-50 rounded-lg px-4 py-3">
        <p className="text-xs text-gray-500 mb-1">Manual entry key</p>
        <p className="text-sm font-mono font-medium text-gray-900 break-all tracking-wider">{secret}</p>
      </div>

      <Button variant="contained" color="secondary" fullWidth onClick={onNext}>
        I've scanned it →
      </Button>
    </div>
  )
}
