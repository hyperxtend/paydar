import { Controller, useFormContext } from 'react-hook-form'
import FormField from '../../components/ui/FormField'
import Select from '../../components/ui/Select'
import { CURRENCIES } from '../../lib/currency'
import type { InvoiceFormData } from '../../schemas/invoice'
import type { Client } from '../../types/client'

interface Props {
  clients:         Client[]
  clientsLoading:  boolean
  currencySymbol:  string
}

/** Client, dates, currency and discount. */
export default function InvoiceDetailsFields({ clients, clientsLoading, currencySymbol }: Props) {
  const { register, control, formState: { errors } } = useFormContext<InvoiceFormData>()

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 space-y-4">
      <h2 className="text-sm font-medium text-gray-700">Invoice details</h2>

      <FormField label="Client" htmlFor="clientId" error={errors.clientId?.message}>
        <Controller
          control={control}
          name="clientId"
          render={({ field }) => (
            <Select
              id="clientId"
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder={clientsLoading ? 'Loading clients…' : 'Select a client…'}
              options={clients.map((c) => ({ value: c.id, label: c.name }))}
            />
          )}
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Issue date" htmlFor="issueDate" error={errors.issueDate?.message}>
          <input id="issueDate" type="date" className="block w-full px-3 py-2 field text-sm" {...register('issueDate')} />
        </FormField>
        <FormField label="Due date" htmlFor="dueDate" error={errors.dueDate?.message}>
          <input id="dueDate" type="date" className="block w-full px-3 py-2 field text-sm" {...register('dueDate')} />
        </FormField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Currency" htmlFor="currency">
          <Controller
            control={control}
            name="currency"
            render={({ field }) => (
              <Select
                id="currency"
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                options={CURRENCIES.map((c) => ({ value: c.code, hint: c.symbol, label: `${c.name} (${c.code})` }))}
              />
            )}
          />
        </FormField>
        <FormField label={`Discount (${currencySymbol})`} htmlFor="discountAmount">
          <input id="discountAmount" type="number" step="0.01" min="0" inputMode="decimal" placeholder="0.00" className="block w-full px-3 py-2 field text-sm" {...register('discountAmount')} />
        </FormField>
      </div>
    </div>
  )
}
