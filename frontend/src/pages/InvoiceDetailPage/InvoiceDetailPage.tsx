import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import { invoicesApi } from '../../api/invoices'
import { paymentsApi } from '../../api/payments'
import InvoiceStatusBadge from '../../components/InvoiceStatusBadge'
import { RecordPaymentModal } from '../../components/RecordPaymentModal'
import Spinner from '../../components/ui/Spinner'
import InvoiceActions from './InvoiceActions'
import InvoiceCard from './InvoiceCard'
import PaymentHistory from './PaymentHistory'

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const paymentStatus = searchParams.get('payment') // 'success' | 'cancelled'

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => invoicesApi.get(id!),
    enabled: !!id,
  })

  const { data: payments = [] } = useQuery({
    queryKey: ['payments', id],
    queryFn: () => paymentsApi.listByInvoice(id!),
    enabled: !!id,
  })

  if (isLoading || !invoice) {
    return <Spinner size="md" className="py-20" />
  }

  const balanceDue = invoice.balanceDue ?? (invoice.total - (invoice.amountPaid ?? 0))

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link to="/invoices" className="hover:text-gray-900">Invoices</Link>
        <span>/</span>
        <span className="text-gray-900">{invoice.number}</span>
      </div>

      {/* Payment feedback banner */}
      {paymentStatus === 'success' && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-700 font-medium">
          Payment received — thank you! The invoice will be updated shortly.
        </div>
      )}
      {paymentStatus === 'cancelled' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 text-sm text-yellow-700">
          Payment was cancelled. No charges were made.
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-shrink-0">
          <h1 className="text-[26px] sm:text-[32px] leading-tight font-bold text-gray-900">{invoice.number}</h1>
          <div className="mt-1"><InvoiceStatusBadge status={invoice.status} /></div>
        </div>
        <InvoiceActions
          invoice={invoice}
          balanceDue={balanceDue}
          onRecordPayment={() => setShowPaymentModal(true)}
        />
      </div>

      <InvoiceCard invoice={invoice} balanceDue={balanceDue} />
      <PaymentHistory payments={payments} />

      {showPaymentModal && (
        <RecordPaymentModal
          invoiceId={invoice.id}
          balanceDue={balanceDue}
          currency={invoice.currency}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  )
}
