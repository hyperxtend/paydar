import { useLayoutEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { invoicesApi } from '../../api/invoices'
import Spinner from '../../components/ui/Spinner'
import { useAuth } from '../../context/AuthContext'
import InvoiceCardList from './InvoiceCardList'
import InvoiceFilterBar from './InvoiceFilterBar'
import InvoiceTable from './InvoiceTable'
import { useInvoiceFilters } from './useInvoiceFilters'

// AppLayout's sticky top bar is h-14
const TOP_BAR_HEIGHT = 56

export default function InvoicesPage() {
  const { canEdit } = useAuth()
  const { data: invoices, isLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: invoicesApi.list,
  })

  // Track the sticky filters block's height (chips can wrap or appear) so the table header sits right below it
  const stickyRef = useRef<HTMLDivElement>(null)
  const [stickyHeight, setStickyHeight] = useState(0)
  useLayoutEffect(() => {
    const el = stickyRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setStickyHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const filters = useInvoiceFilters(invoices)
  const { visible, hasFilters, clearFilters } = filters

  return (
    <div>
      {/* From md up, title, search and filters stick under the top bar; the negative margin cancels main's top
          padding so rows can't peek above. On phones they scroll away to leave room for the list. */}
      <div ref={stickyRef} className="md:sticky md:top-14 z-20 -mt-6 pt-6 lg:-mt-8 lg:pt-8 pb-3 bg-[#F5F7FA]">
        <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
          <div>
            <h1 className="text-[28px] sm:text-[34px] leading-tight font-bold text-gray-900">Invoices</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {visible.length} total
              {hasFilters && <span className="text-gray-400"> · filtered from {invoices?.length ?? 0}</span>}
            </p>
          </div>
          {canEdit && (
            <Link
              to="/invoices/new"
              className="btn-primary"
            >
              <svg className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.25}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New invoice
            </Link>
          )}
        </div>

        {!!invoices?.length && <InvoiceFilterBar invoices={invoices} filters={filters} />}
      </div>

      {isLoading ? (
        <Spinner size="md" className="py-16" />
      ) : invoices && invoices.length > 0 ? (
        // overflow-clip (not hidden) rounds the header's corners without creating a scroll container,
        // so the header row still sticks and its square corners leave no gaps for rows to peek through
        <div className="bg-white border border-gray-200 rounded-xl overflow-clip">
          <InvoiceCardList invoices={visible} />
          {/* Pins directly under the sticky filters block, whatever its current height */}
          <InvoiceTable
            invoices={visible}
            sortKey={filters.sortKey}
            sortDir={filters.sortDir}
            toggleSort={filters.toggleSort}
            stickyTop={TOP_BAR_HEIGHT + stickyHeight}
          />

          {visible.length === 0 && (
            <div className="text-center py-14">
              <p className="text-gray-500 text-sm">No invoices match your filters.</p>
              <button type="button" onClick={clearFilters} className="mt-2 text-sm text-brand-600 font-medium hover:text-brand-700">
                Clear filters
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-gray-200 rounded-xl">
          <p className="text-gray-500 text-sm">No invoices yet.</p>
          {canEdit && (
            <Link
              to="/invoices/new"
              className="mt-3 inline-block text-sm text-brand-600 font-medium hover:text-brand-700"
            >
              Create your first invoice →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
