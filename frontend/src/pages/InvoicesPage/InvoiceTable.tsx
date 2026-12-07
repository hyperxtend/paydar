import { useNavigate } from 'react-router-dom'
import InvoiceStatusBadge from '../../components/InvoiceStatusBadge'
import { formatMoney } from '../../lib/currency'
import { formatDate } from '../../lib/date'
import type { InvoiceSummary } from '../../types/invoice'
import type { SortDir, SortKey } from './useInvoiceFilters'

const columns: { label: string; sortKey?: SortKey }[] = [
  { label: 'Invoice', sortKey: 'number' },
  { label: 'Client' },
  { label: 'Issued',  sortKey: 'issueDate' },
  { label: 'Due',     sortKey: 'dueDate' },
  { label: 'Amount',  sortKey: 'total' },
  { label: 'Status' },
]

function SortIcon({ dir }: { dir?: SortDir }) {
  return (
    <svg className={`h-3.5 w-3.5 ${dir ? 'text-navy-600' : 'text-gray-300 group-hover:text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.25}>
      {dir === 'asc' && <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />}
      {dir === 'desc' && <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />}
      {!dir && <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />}
    </svg>
  )
}

interface Props {
  invoices:   InvoiceSummary[]
  sortKey:    SortKey
  sortDir:    SortDir
  toggleSort: (key: SortKey) => void
  stickyTop:  number   // where the header row pins while scrolling
}

export default function InvoiceTable({ invoices, sortKey, sortDir, toggleSort, stickyTop }: Props) {
  const navigate = useNavigate()

  return (
    <table className="hidden md:table min-w-full">
      {/* Pins directly under the sticky filters block, whatever its current height */}
      <thead className="sticky z-10" style={{ top: stickyTop }}>
        <tr>
          {columns.map(({ label, sortKey: key }) => {
            const active = !!key && key === sortKey
            return (
              <th
                key={label}
                aria-sort={key ? (active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
                className="bg-gray-50 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide shadow-[inset_0_-1px_0] shadow-gray-200"
              >
                {key ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(key)}
                    className={`group inline-flex items-center gap-1 uppercase tracking-wide active:scale-100 ${active ? 'text-navy-700' : 'hover:text-gray-700'}`}
                  >
                    {label}
                    <SortIcon dir={active ? sortDir : undefined} />
                  </button>
                ) : (
                  label
                )}
              </th>
            )
          })}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {invoices.map((inv) => (
          <tr
            key={inv.id}
            tabIndex={0}
            aria-label={`Open invoice ${inv.number}`}
            onClick={() => navigate(`/invoices/${inv.id}`)}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`/invoices/${inv.id}`)}
            className="cursor-pointer hover:bg-navy-50/60 focus-visible:outline-none focus-visible:bg-navy-50 transition-colors"
          >
            <td className="px-4 py-3 text-sm font-medium text-gray-900">{inv.number}</td>
            <td className="px-4 py-3 text-sm text-gray-700">{inv.clientName}</td>
            <td className="px-4 py-3 text-sm text-gray-500">{formatDate(inv.issueDate)}</td>
            <td className="px-4 py-3 text-sm text-gray-500">{formatDate(inv.dueDate)}</td>
            <td className="px-4 py-3 text-sm font-medium text-gray-900 whitespace-nowrap">
              {formatMoney(inv.total, inv.currency)}
            </td>
            <td className="px-4 py-3">
              <InvoiceStatusBadge status={inv.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
