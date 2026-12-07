import { z } from 'zod'

export const paymentSchema = z.object({
  amount:        z.coerce.number().positive('Amount must be positive'),
  paymentMethod: z.string().min(1),
  reference:     z.string().optional(),
  notes:         z.string().optional(),
  paidAt:        z.string().optional(),
})

export type PaymentFormData = z.infer<typeof paymentSchema>
