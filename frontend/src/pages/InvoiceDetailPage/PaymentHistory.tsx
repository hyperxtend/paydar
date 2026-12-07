import { formatMoney } from '../../lib/currency'
import { formatDate } from '../../lib/date'
import { PAYMENT_METHOD_LABELS } from '../../types/payment'
import type { Payment } from '../../types/payment'

export default function PaymentHistory({ payments }: { payments: Payment[] }) {
  if (payments.length === 0) return null

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
      <div className="px-5 py-3 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-900">Payment history</h2>
      </div>
      <table className="min-w-full text-sm divide-y divide-gray-100">
        <thead className="bg-gray-50">
          <tr>
            {['Date', 'Method', 'Reference', 'Recorded by', 'Amount'].map((h) => (
              <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-50">
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">
                {formatDate(p.paidAt)}
              </td>
              <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{PAYMENT_METHOD_LABELS[p.paymentMethod]}</td>
              <td className="px-4 py-2.5 text-gray-500 truncate max-w-[140px]">{p.reference ?? '—'}</td>
              <td className="px-4 py-2.5 text-gray-500">{p.recordedBy ?? 'Stripe'}</td>
              <td className="px-4 py-2.5 font-medium text-gray-900 whitespace-nowrap">
                {formatMoney(p.amount, p.currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
