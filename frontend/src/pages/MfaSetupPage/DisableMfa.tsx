import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Alert, AlertTitle, Button } from '@mui/material'
import { mfaApi } from '../../api/mfa'
import TotpForm from './TotpForm'

/** Shown when MFA is already on: current status plus the form to turn it off. */
export default function DisableMfa() {
  const queryClient = useQueryClient()
  const { mutate: disable, isPending, isError } = useMutation({
    mutationFn: (code: string) => mfaApi.disable(Number(code)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mfa-status'] }),
  })

  return (
    <>
      <Alert severity="success">
        <AlertTitle>MFA is enabled</AlertTitle>
        Your account requires a TOTP code at every login.
      </Alert>

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Disable MFA</h2>
        <p className="text-xs text-gray-500 mb-4">
          Enter your current authenticator code to disable two-factor authentication.
        </p>
        <TotpForm onSubmit={disable} isInvalid={isError}>
          <Button type="submit" variant="contained" color="error" disabled={isPending}>
            {isPending ? 'Disabling…' : 'Disable'}
          </Button>
        </TotpForm>
      </div>
    </>
  )
}
