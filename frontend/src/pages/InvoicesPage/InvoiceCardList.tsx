import { Link } from 'react-router-dom'
import InvoiceStatusBadge from '../../components/InvoiceStatusBadge'
import { formatMoney } from '../../lib/currency'
import { formatDate } from '../../lib/date'
import type { InvoiceSummary } from '../../types/invoice'

/** Phones: one tappable card per invoice instead of a squeezed table. */
export default function InvoiceCardList({ invoices }: { invoices: InvoiceSummary[] }) {
  return (
    <ul className="md:hidden divide-y divide-gray-100">
      {invoices.map((inv) => (
        <li key={inv.id}>
          <Link
            to={`/invoices/${inv.id}`}
            className="block px-4 py-3 active:bg-navy-50/60"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">{inv.number}</p>
                <p className="text-sm text-gray-600 truncate">{inv.clientName}</p>
              </div>
              <p className="text-sm font-semibold text-gray-900 tabular-nums whitespace-nowrap">
                {formatMoney(inv.total, inv.currency)}
              </p>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <p className="text-xs text-gray-500">Due {formatDate(inv.dueDate)}</p>
              <InvoiceStatusBadge status={inv.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
