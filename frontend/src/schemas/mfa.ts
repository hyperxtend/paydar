import { z } from 'zod'

export const totpSchema = z.object({
  // Authenticator apps show "123 456", so spaces are allowed and stripped
  code: z
    .string()
    .transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^\d{6}$/, 'Enter the 6-digit code')),
})

export type TotpFormData = z.infer<typeof totpSchema>
