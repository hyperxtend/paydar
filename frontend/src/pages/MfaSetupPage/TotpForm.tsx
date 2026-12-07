import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Box, TextField } from '@mui/material'
import { totpSchema, type TotpFormData } from '../../schemas/mfa'

interface Props {
  onSubmit:    (code: string) => void
  isInvalid:   boolean      // the server rejected the last code
  autoFocus?:  boolean
  children:    ReactNode    // the form's buttons
}

/** One 6-digit authenticator code; shared by enabling and disabling MFA. */
export default function TotpForm({ onSubmit, isInvalid, autoFocus, children }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<TotpFormData>({
    resolver: zodResolver(totpSchema),
    defaultValues: { code: '' },
  })
  const { ref, ...field } = register('code')
  const error = errors.code?.message ?? (isInvalid ? 'Invalid code — try again.' : undefined)

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(({ code }) => onSubmit(code))}
      sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <TextField
        {...field}
        inputRef={ref}
        id="totp-code"
        label="6-digit code"
        autoComplete="one-time-code"
        autoFocus={autoFocus}
        fullWidth
        error={!!error}
        helperText={error}
        slotProps={{
          htmlInput: { inputMode: 'numeric', maxLength: 7, style: { fontFamily: 'monospace', letterSpacing: '0.2em' } },
        }}
      />
      <Box sx={{ display: 'flex', gap: 1.5 }}>{children}</Box>
    </Box>
  )
}
