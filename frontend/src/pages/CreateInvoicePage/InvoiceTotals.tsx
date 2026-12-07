import { useFormContext, useWatch } from 'react-hook-form'
import { formatMoney } from '../../lib/currency'
import type { InvoiceFormData } from '../../schemas/invoice'

function calcLineAmount(qty: number, price: number) {
  return isNaN(qty) || isNaN(price) ? 0 : qty * price
}

/** Running totals while the invoice is being typed; the backend calculates the stored amounts. */
export default function InvoiceTotals() {
  const { control } = useFormContext<InvoiceFormData>()
  const items    = useWatch({ control, name: 'items' }) ?? []
  const discount = Number(useWatch({ control, name: 'discountAmount' })) || 0
  const currency = useWatch({ control, name: 'currency' })

  const subtotal = items.reduce(
    (sum, item) => sum + calcLineAmount(Number(item.quantity), Number(item.unitPrice)),
    0,
  )
  const tax = items.reduce((sum, item) => {
    const line = calcLineAmount(Number(item.quantity), Number(item.unitPrice))
    return sum + line * (Number(item.taxRate ?? 0) / 100)
  }, 0)
  const total = subtotal + tax - discount

  const fmt = (n: number) => formatMoney(n, currency)

  return (
    <div className="mt-5 border-t border-gray-100 pt-4 space-y-1 text-sm">
      <div className="flex justify-between text-gray-600">
        <span>Subtotal</span><span>{fmt(subtotal)}</span>
      </div>
      <div className="flex justify-between text-gray-600">
        <span>Tax</span><span>{fmt(tax)}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-gray-600">
          <span>Discount</span><span>−{fmt(discount)}</span>
        </div>
      )}
      <div className="flex justify-between font-semibold text-gray-900 text-base pt-1 border-t border-gray-100">
        <span>Total</span><span>{fmt(total)}</span>
      </div>
    </div>
  )
}
