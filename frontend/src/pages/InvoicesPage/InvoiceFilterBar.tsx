import { useMemo } from 'react'
import MultiSelect from '../../components/ui/MultiSelect'
import Select from '../../components/ui/Select'
import { STATUS_LABELS } from '../../types/invoice'
import type { InvoiceStatus, InvoiceSummary } from '../../types/invoice'
import FilterChip from './FilterChip'
import type { InvoiceFilters } from './useInvoiceFilters'

// Lifecycle order for the status filter
const STATUS_ORDER: InvoiceStatus[] = ['DRAFT', 'SENT', 'PARTIALLY_PAID', 'OVERDUE', 'PAID', 'VOID']

const PERIODS = [
  { value: '',     label: 'Any time' },
  { value: '30',   label: 'Last 30 days' },
  { value: '90',   label: 'Last 90 days' },
  { value: 'year', label: 'This year' },
]

/** Search box, filter dropdowns and the chips for whatever is active. */
export default function InvoiceFilterBar({ invoices, filters }: { invoices: InvoiceSummary[]; filters: InvoiceFilters }) {
  const { q, statuses, client, period, hasFilters, setParam, setStatuses, clearFilters } = filters

  const clientOptions = useMemo(
    () => [...new Set(invoices.map((i) => i.clientName))].sort().map((name) => ({ value: name, label: name })),
    [invoices],
  )

  return (
    <>
      {/* Search + filters (all combine) */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative basis-full sm:basis-auto sm:flex-1 sm:min-w-[220px]">
          <svg className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="search"
            value={q}
            onChange={(e) => setParam({ q: e.target.value })}
            placeholder="Search..."
            aria-label="Search invoices"
            className="field pl-9 pr-3 py-2 text-sm bg-white ring-1 ring-black/[0.06]"
          />
        </div>
        <MultiSelect
          className="flex-1 min-w-[9rem] sm:flex-none sm:w-48"
          aria-label="Filter by status"
          placeholder="All statuses"
          pluralLabel="statuses"
          value={statuses}
          onChange={setStatuses}
          options={STATUS_ORDER.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
        />
        <Select
          className="flex-1 min-w-[9rem] sm:flex-none sm:w-48"
          aria-label="Filter by client"
          value={client}
          onChange={(v) => setParam({ client: v })}
          options={[{ value: '', label: 'All clients' }, ...clientOptions]}
        />
        <Select
          className="flex-1 min-w-[9rem] sm:flex-none sm:w-36"
          aria-label="Filter by issue date"
          value={period}
          onChange={(v) => setParam({ issued: v })}
          options={PERIODS}
        />
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 mt-3">
          {q && <FilterChip label={`“${q}”`} onRemove={() => setParam({ q: '' })} />}
          {statuses.map((s) => (
            <FilterChip key={s} label={STATUS_LABELS[s]} onRemove={() => setStatuses(statuses.filter((x) => x !== s))} />
          ))}
          {client && <FilterChip label={client} onRemove={() => setParam({ client: '' })} />}
          {period && <FilterChip label={PERIODS.find((p) => p.value === period)?.label ?? period} onRemove={() => setParam({ issued: '' })} />}
          <button type="button" onClick={clearFilters} className="text-xs font-medium text-gray-500 hover:text-gray-800">
            Clear all
          </button>
        </div>
      )}
    </>
  )
}
