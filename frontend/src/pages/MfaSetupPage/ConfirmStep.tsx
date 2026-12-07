import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@mui/material'
import { mfaApi } from '../../api/mfa'
import TotpForm from './TotpForm'

interface Props {
  onBack:      () => void
  onConfirmed: (backupCodes: string[]) => void
}

export default function ConfirmStep({ onBack, onConfirmed }: Props) {
  const queryClient = useQueryClient()
  const { mutate: confirmEnrol, isPending, isError } = useMutation({
    mutationFn: (code: string) => mfaApi.confirmEnrol(Number(code)),
    onSuccess: (backupCodes) => {
      onConfirmed(backupCodes)
      queryClient.invalidateQueries({ queryKey: ['mfa-status'] })
    },
  })

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
      <p className="text-sm text-gray-600">
        Enter the 6-digit code shown in your authenticator app to confirm the setup.
      </p>

      <TotpForm onSubmit={confirmEnrol} isInvalid={isError} autoFocus>
        <Button variant="outlined" color="inherit" fullWidth onClick={onBack}>
          ← Back
        </Button>
        <Button type="submit" variant="contained" color="secondary" fullWidth disabled={isPending}>
          {isPending ? 'Verifying…' : 'Enable MFA'}
        </Button>
      </TotpForm>
    </div>
  )
}
