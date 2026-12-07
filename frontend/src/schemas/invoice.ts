import { z } from 'zod'
import { DEFAULT_CURRENCY } from '../lib/currency'

const invoiceItemSchema = z.object({
  description: z.string().min(1, 'Required'),
  quantity:    z.coerce.number().positive('Must be > 0'),
  unitPrice:   z.coerce.number().min(0, 'Cannot be negative'),
  taxRate:     z.coerce.number().min(0).max(100).optional(),
})

export const invoiceSchema = z.object({
  clientId:       z.string().uuid('Select a client'),
  issueDate:      z.string().min(1, 'Required'),
  dueDate:        z.string().min(1, 'Required'),
  currency:       z.string().default(DEFAULT_CURRENCY),
  discountAmount: z.coerce.number().min(0).optional(),
  notes:          z.string().optional(),
  items:          z.array(invoiceItemSchema).min(1, 'Add at least one item'),
})

export type InvoiceFormData = z.infer<typeof invoiceSchema>
