import { useFieldArray, useFormContext } from 'react-hook-form'
import type { InvoiceFormData } from '../../schemas/invoice'
import { EMPTY_ITEM } from './emptyItem'

/** Editable list of invoice line items. */
export default function LineItems({ currencySymbol: symbol }: { currencySymbol: string }) {
  const { register, control } = useFormContext<InvoiceFormData>()
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })

  return (
    <>
      <div className="space-y-3">
        <div className="hidden sm:grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 px-1">
          <span className="col-span-5">Description</span>
          <span className="col-span-2 text-right">Qty</span>
          <span className="col-span-2 text-right">Price ({symbol})</span>
          <span className="col-span-2 text-right">Tax %</span>
        </div>

        {/* Phones: description on its own row, then qty / price / tax with their own mini labels */}
        {fields.map((field, i) => (
          <div key={field.id} className="grid grid-cols-12 gap-2 items-end sm:items-start pb-3 border-b border-gray-100 last:border-0 sm:pb-0 sm:border-0">
            <div className="col-span-12 sm:col-span-5">
              <input
                placeholder="Description"
                aria-label="Description"
                className="block w-full px-3 py-2 field text-sm"
                {...register(`items.${i}.description`)}
              />
            </div>
            <div className="col-span-3 sm:col-span-2">
              <span className="sm:hidden block text-[11px] font-medium text-gray-500 mb-0.5">Qty</span>
              <input
                type="number" step="0.01" min="0.01" inputMode="decimal"
                aria-label="Quantity"
                className="block w-full px-3 py-2 field text-sm text-right"
                {...register(`items.${i}.quantity`)}
              />
            </div>
            <div className="col-span-5 sm:col-span-2">
              <span className="sm:hidden block text-[11px] font-medium text-gray-500 mb-0.5">Price ({symbol})</span>
              <input
                type="number" step="0.01" min="0" inputMode="decimal"
                aria-label="Unit price"
                className="block w-full px-3 py-2 field text-sm text-right"
                {...register(`items.${i}.unitPrice`)}
              />
            </div>
            <div className="col-span-3 sm:col-span-2">
              <span className="sm:hidden block text-[11px] font-medium text-gray-500 mb-0.5">Tax %</span>
              <input
                type="number" step="0.1" min="0" max="100" inputMode="decimal"
                aria-label="Tax rate"
                className="block w-full px-3 py-2 field text-sm text-right"
                {...register(`items.${i}.taxRate`)}
              />
            </div>
            <div className="col-span-1 flex items-center justify-center pb-2 sm:pb-0 sm:pt-2">
              {fields.length > 1 && (
                <button type="button" onClick={() => remove(i)} className="text-gray-400 hover:text-red-500 text-lg leading-none">×</button>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => append(EMPTY_ITEM)}
        className="mt-3 text-sm text-brand-600 font-medium hover:text-brand-700"
      >
        + Add line item
      </button>
    </>
  )
}
