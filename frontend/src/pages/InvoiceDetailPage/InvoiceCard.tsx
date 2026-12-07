import { formatMoney } from '../../lib/currency'
import { formatDate } from '../../lib/date'
import type { Invoice } from '../../types/invoice'

/** The invoice itself: client, dates, line items, totals and notes. */
export default function InvoiceCard({ invoice, balanceDue }: { invoice: Invoice; balanceDue: number }) {
  const money = (amount: number) => formatMoney(amount, invoice.currency)

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-4 border-b border-gray-100">
        <div className="space-y-2 min-w-0 break-words">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Billed to</p>
          <p className="font-medium text-gray-900">{invoice.client.name}</p>
          <p className="text-sm text-gray-600">{invoice.client.email}</p>
          {invoice.client.phone && <p className="text-sm text-gray-500">{invoice.client.phone}</p>}
          {invoice.client.address && <p className="text-sm text-gray-500">{invoice.client.address}</p>}
        </div>
        {/* Sits against the card's right edge, contents left-aligned so the labels stack in a column */}
        <div className="sm:justify-self-end space-y-2">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Dates</p>
          <div>
            <p className="text-xs text-gray-400">Issued on</p>
            <p className="text-sm text-gray-700">{formatDate(invoice.issueDate, 'long')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Due</p>
            <p className="text-sm text-gray-700">{formatDate(invoice.dueDate, 'long')}</p>
          </div>
        </div>
      </div>

      {/* Line items; Price and Tax drop off on phones (Amount already carries the line total) */}
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-100">
            <th className="pb-2 text-left">Description</th>
            <th className="pb-2 pl-3 text-right">Qty</th>
            <th className="hidden sm:table-cell pb-2 pl-3 text-right">Price</th>
            <th className="hidden sm:table-cell pb-2 pl-3 text-right">Tax</th>
            <th className="pb-2 pl-3 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {invoice.items.map((item) => (
            <tr key={item.id}>
              <td className="py-2 text-gray-800 break-words">{item.description}</td>
              <td className="py-2 pl-3 text-right text-gray-600">{item.quantity}</td>
              <td className="hidden sm:table-cell py-2 pl-3 text-right text-gray-600 whitespace-nowrap">{money(item.unitPrice)}</td>
              <td className="hidden sm:table-cell py-2 pl-3 text-right text-gray-500">{item.taxRate}%</td>
              <td className="py-2 pl-3 text-right font-medium text-gray-900 whitespace-nowrap">{money(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="border-t border-gray-100 pt-4 space-y-1 text-sm">
        <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{money(invoice.subtotal)}</span></div>
        <div className="flex justify-between text-gray-600"><span>Tax</span><span>{money(invoice.taxAmount)}</span></div>
        {invoice.discountAmount > 0 && (
          <div className="flex justify-between text-gray-600"><span>Discount</span><span>−{money(invoice.discountAmount)}</span></div>
        )}
        <div className="flex justify-between font-semibold text-gray-900 text-base pt-2 border-t border-gray-200">
          <span>Total</span><span>{money(invoice.total)}</span>
        </div>
        {(invoice.amountPaid ?? 0) > 0 && (
          <>
            <div className="flex justify-between text-green-600 text-sm">
              <span>Amount paid</span><span>−{money(invoice.amountPaid ?? 0)}</span>
            </div>
            <div className="flex justify-between font-semibold text-gray-900 text-base pt-1 border-t border-gray-200">
              <span>Balance due</span><span>{money(Math.max(0, balanceDue))}</span>
            </div>
          </>
        )}
      </div>

      {invoice.notes && (
        <div className="border-t border-gray-100 pt-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Notes</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{invoice.notes}</p>
        </div>
      )}
    </div>
  )
}
