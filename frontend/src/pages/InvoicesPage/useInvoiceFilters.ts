import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { STATUS_LABELS } from '../../types/invoice'
import type { InvoiceStatus, InvoiceSummary } from '../../types/invoice'

export type SortKey = 'number' | 'issueDate' | 'dueDate' | 'total'
export type SortDir = 'asc' | 'desc'

const SORT_KEYS: SortKey[] = ['number', 'issueDate', 'dueDate', 'total']

function issuedWithin(issueDate: string, period: string) {
  if (!period) return true
  const issued = new Date(issueDate)
  const now = new Date()
  if (period === 'year') return issued.getFullYear() === now.getFullYear()
  return now.getTime() - issued.getTime() <= Number(period) * 86_400_000
}

function compare(a: InvoiceSummary, b: InvoiceSummary, key: SortKey) {
  switch (key) {
    case 'total':  return a.total - b.total
    case 'number': return a.number.localeCompare(b.number, 'en-GB', { numeric: true, sensitivity: 'base' })
    default:       return a[key].localeCompare(b[key])
  }
}

/** Filters and sort live in the URL so they survive a trip to an invoice and back. */
export function useInvoiceFilters(invoices: InvoiceSummary[] = []) {
  const [params, setParams] = useSearchParams()
  const q       = params.get('q') ?? ''
  const statusParam = params.get('status') ?? ''
  const statuses = useMemo(() => statusParam.split(',').filter(Boolean) as InvoiceStatus[], [statusParam])
  const client  = params.get('client') ?? ''
  const period  = params.get('issued') ?? ''
  const sortParam = params.get('sort') as SortKey | null
  const sortKey: SortKey = sortParam && SORT_KEYS.includes(sortParam) ? sortParam : 'issueDate'
  const sortDir = (params.get('dir') as SortDir | null) ?? 'desc'

  function setParam(updates: Record<string, string>) {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      for (const [key, value] of Object.entries(updates)) {
        if (value) next.set(key, value)
        else next.delete(key)
      }
      return next
    }, { replace: true })
  }

  function toggleSort(key: SortKey) {
    // First click on a new column: invoice no. ascending, dates/amounts newest/largest first
    const firstDir: SortDir = key === 'number' ? 'asc' : 'desc'
    setParam({ sort: key, dir: key === sortKey ? (sortDir === 'asc' ? 'desc' : 'asc') : firstDir })
  }

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase()
    return invoices
      .filter((inv) =>
        !term ||
        inv.number.toLowerCase().includes(term) ||
        inv.clientName.toLowerCase().includes(term) ||
        STATUS_LABELS[inv.status].toLowerCase().includes(term),
      )
      .filter((inv) => statuses.length === 0 || statuses.includes(inv.status))
      .filter((inv) => !client || inv.clientName === client)
      .filter((inv) => issuedWithin(inv.issueDate, period))
      .sort((a, b) => compare(a, b, sortKey) * (sortDir === 'asc' ? 1 : -1))
  }, [invoices, q, statuses, client, period, sortKey, sortDir])

  const setStatuses = (next: InvoiceStatus[]) => setParam({ status: next.join(',') })
  const hasFilters = !!(q || statuses.length || client || period)
  const clearFilters = () => setParam({ q: '', status: '', client: '', issued: '' })

  return { q, statuses, client, period, sortKey, sortDir, visible, hasFilters, setParam, setStatuses, clearFilters, toggleSort }
}

export type InvoiceFilters = ReturnType<typeof useInvoiceFilters>
