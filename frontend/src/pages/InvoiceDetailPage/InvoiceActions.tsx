import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { invoicesApi } from '../../api/invoices'
import { paymentsApi } from '../../api/payments'
import { useAuth } from '../../context/AuthContext'
import type { Invoice, InvoiceStatus } from '../../types/invoice'
import { useShareLink } from './useShareLink'

const NEXT_ACTIONS: Partial<Record<InvoiceStatus, { label: string; status: InvoiceStatus }[]>> = {
  DRAFT:          [{ label: 'Mark as sent', status: 'SENT' }, { label: 'Void', status: 'VOID' }],
  SENT:           [{ label: 'Mark partly paid', status: 'PARTIALLY_PAID' }, { label: 'Void', status: 'VOID' }],
  PARTIALLY_PAID: [{ label: 'Void', status: 'VOID' }],
  OVERDUE:        [{ label: 'Void', status: 'VOID' }],
}

const PAYABLE_STATUSES: InvoiceStatus[] = ['SENT', 'PARTIALLY_PAID', 'OVERDUE']

interface Props {
  invoice:         Invoice
  balanceDue:      number
  onRecordPayment: () => void
}

/** Status changes, payment, PDF, share and delete buttons for one invoice. */
export default function InvoiceActions({ invoice, balanceDue, onRecordPayment }: Props) {
  const { id } = invoice
  const { canEdit } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [pdfLoading, setPdfLoading] = useState(false)
  const { copied: linkCopied, copy: copyLink } = useShareLink(invoice.shareToken)

  const { mutate: changeStatus } = useMutation({
    mutationFn: (status: InvoiceStatus) => invoicesApi.updateStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invoice', id] }),
  })

  const { mutate: deleteInvoice } = useMutation({
    mutationFn: () => invoicesApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['invoices'] }); navigate('/invoices') },
  })

  const { mutate: stripeCheckout, isPending: stripeLoading } = useMutation({
    mutationFn: () => paymentsApi.createStripeCheckout(id),
    onSuccess: (data) => { window.location.href = data.checkoutUrl },
  })

  const downloadPdf = async () => {
    setPdfLoading(true)
    try {
      await invoicesApi.downloadPdf(id, `invoice-${invoice.number}.pdf`)
    } finally {
      setPdfLoading(false)
    }
  }

  // Viewers keep the PDF and share buttons only
  const actions = canEdit ? NEXT_ACTIONS[invoice.status] ?? [] : []
  const isPayable = canEdit && PAYABLE_STATUSES.includes(invoice.status)

  return (
    <div className="flex flex-wrap gap-2 sm:justify-end">
      {/* Status transition buttons */}
      {actions.map((action) => (
        <button
          key={action.status}
          onClick={() => changeStatus(action.status)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
            action.status === 'VOID'
              ? 'border-gray-300 text-gray-600 hover:bg-gray-50'
              : 'border-brand-600 text-brand-600 hover:bg-brand-50'
          }`}
        >
          {action.label}
        </button>
      ))}

      {/* Payment buttons */}
      {isPayable && balanceDue > 0 && (
        <>
          <button
            onClick={onRecordPayment}
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 transition-colors"
          >
            Record payment
          </button>
          <button
            onClick={() => stripeCheckout()}
            disabled={stripeLoading}
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50 transition-colors"
          >
            {stripeLoading ? 'Redirecting…' : 'Pay with Stripe'}
          </button>
        </>
      )}

      {/* PDF download */}
      <button
        onClick={downloadPdf}
        disabled={pdfLoading}
        className="px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors flex items-center gap-1.5"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
        {pdfLoading ? 'Generating…' : 'PDF'}
      </button>

      {/* Share link */}
      <button
        onClick={copyLink}
        className="px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
        </svg>
        {linkCopied ? 'Copied!' : 'Share link'}
      </button>

      {canEdit && invoice.status === 'DRAFT' && (
        <button
          onClick={() => { if (confirm('Delete this invoice?')) deleteInvoice() }}
          className="px-3 py-1.5 rounded-lg text-sm font-medium border border-red-300 text-red-600 hover:bg-red-50 transition-colors"
        >
          Delete
        </button>
      )}
    </div>
  )
}
