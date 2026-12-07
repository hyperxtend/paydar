import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { paymentsApi } from '../api/payments'
import { PAYMENT_METHOD_LABELS } from '../types/payment'
import type { PaymentMethod } from '../types/payment'
import FormField from './ui/FormField'
import Select from './ui/Select'
import { currencySymbol, formatMoney } from '../lib/currency'
import { paymentSchema, type PaymentFormData } from '../schemas/payment'

const METHODS: PaymentMethod[] = ['BANK_TRANSFER', 'CARD', 'CASH', 'CHEQUE', 'OTHER']

interface Props {
  invoiceId:  string
  balanceDue: number
  currency:   string
  onClose:    () => void
}

export function RecordPaymentModal({ invoiceId, balanceDue, currency, onClose }: Props) {
  const queryClient = useQueryClient()

  const { register, control, handleSubmit, formState: { errors } } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: balanceDue,
      paymentMethod: 'BANK_TRANSFER',
    },
  })

  const { mutate, isPending } = useMutation({
    mutationFn: (data: PaymentFormData) =>
      paymentsApi.record(invoiceId, {
        amount:        data.amount,
        paymentMethod: data.paymentMethod as PaymentMethod,
        reference:     data.reference || undefined,
        notes:         data.notes || undefined,
        paidAt:        data.paidAt ? new Date(data.paidAt).toISOString() : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoice', invoiceId] })
      queryClient.invalidateQueries({ queryKey: ['payments', invoiceId] })
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      onClose()
    },
  })

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40">
      {/* Bottom sheet on phones, centred dialog from sm up */}
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-md sm:mx-4 max-h-[90dvh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Record Payment</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Balance due: <span className="font-medium text-gray-700">{formatMoney(balanceDue, currency)}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit((d) => mutate(d))} className="px-6 py-5 space-y-4">
          <FormField label={`Amount (${currencySymbol(currency)})`} htmlFor="amount" error={errors.amount?.message}>
            <input
              {...register('amount')}
              id="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              className="w-full field px-3 py-2 text-sm"
            />
          </FormField>

          <FormField label="Payment method" htmlFor="paymentMethod">
            <Controller
              control={control}
              name="paymentMethod"
              render={({ field }) => (
                <Select
                  id="paymentMethod"
                  value={field.value as PaymentMethod}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  options={METHODS.map((m) => ({ value: m, label: PAYMENT_METHOD_LABELS[m] }))}
                />
              )}
            />
          </FormField>

          <FormField label="Reference" hint="optional" htmlFor="reference">
            <input
              {...register('reference')}
              id="reference"
              placeholder="e.g. bank ref, cheque number"
              className="w-full field px-3 py-2 text-sm"
            />
          </FormField>

          <FormField label="Payment date" hint="defaults to today" htmlFor="paidAt">
            <input
              {...register('paidAt')}
              id="paidAt"
              type="datetime-local"
              className="w-full field px-3 py-2 text-sm"
            />
          </FormField>

          <FormField label="Notes" hint="optional" htmlFor="paymentNotes">
            <textarea
              {...register('notes')}
              id="paymentNotes"
              rows={2}
              className="w-full field px-3 py-2 text-sm resize-none"
            />
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors"
            >
              {isPending ? 'Recording…' : 'Record payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
