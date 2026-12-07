import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { clientsApi } from '../../api/clients'
import { invoicesApi } from '../../api/invoices'
import FormField from '../../components/ui/FormField'
import { DEFAULT_CURRENCY, currencySymbol } from '../../lib/currency'
import { invoiceSchema, type InvoiceFormData } from '../../schemas/invoice'
import { EMPTY_ITEM } from './emptyItem'
import InvoiceDetailsFields from './InvoiceDetailsFields'
import InvoiceTotals from './InvoiceTotals'
import LineItems from './LineItems'

export default function CreateInvoicePage() {
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: clients = [], isLoading: clientsLoading } = useQuery({ queryKey: ['clients'], queryFn: clientsApi.list })

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: { currency: DEFAULT_CURRENCY, items: [EMPTY_ITEM] },
  })
  const symbol = currencySymbol(useWatch({ control: form.control, name: 'currency' }))

  const { mutateAsync } = useMutation({
    mutationFn: invoicesApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invoices'] }),
  })

  const onSubmit = async (data: InvoiceFormData) => {
    const invoice = await mutateAsync(data)
    navigate(`/invoices/${invoice.id}`)
  }

  return (
    <div className="lg:px-8 lg:py-8 max-w-3xl">
      <h1 className="text-[28px] sm:text-[34px] leading-tight font-bold text-gray-900 mb-6">New invoice</h1>

      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <InvoiceDetailsFields clients={clients} clientsLoading={clientsLoading} currencySymbol={symbol} />

          <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
            <h2 className="text-sm font-medium text-gray-700 mb-3">Line items</h2>
            <LineItems currencySymbol={symbol} />
            <InvoiceTotals />
          </div>

          {/* Notes */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
            <FormField label="Notes" hint="optional" htmlFor="notes">
              <textarea
                id="notes"
                rows={3}
                placeholder="Payment terms, bank details, or any other notes for the client…"
                className="block w-full px-3 py-2 field text-sm resize-none"
                {...form.register('notes')}
              />
            </FormField>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="px-6 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {form.formState.isSubmitting ? 'Saving…' : 'Save as draft'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              Cancel
            </button>
          </div>
        </form>
      </FormProvider>
    </div>
  )
}
