import { z } from 'zod'

export const notificationRuleSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  triggerDaysOffset: z.coerce.number().int('Must be a whole number'),
  channels: z.array(z.string()).min(1, 'Select at least one channel'),
  active: z.boolean(),
})

export type NotificationRuleFormData = z.infer<typeof notificationRuleSchema>
