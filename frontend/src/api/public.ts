import axios from 'axios'
import type { PublicInvoice } from '../types/invoice'

/**
 * Unauthenticated API client for the client portal.
 * Uses a plain axios instance (no auth interceptor).
 */
const publicClient = axios.create({ baseURL: '/api' })

export const publicApi = {
  getInvoice: (token: string): Promise<PublicInvoice> =>
    publicClient.get<PublicInvoice>(`/v1/public/invoices/${token}`).then(r => r.data),

  /** Returns a blob URL for the PDF — caller is responsible for revoking it. */
  downloadPdfUrl: (token: string) =>
    `/api/v1/public/invoices/${token}/pdf`,

  // ── Web Push opt-in for the client's device ──────────────────────────────
  getVapidPublicKey: (): Promise<string> =>
    publicClient
      .get<{ publicKey: string }>('/v1/public/invoices/push/vapid-public-key')
      .then(r => r.data.publicKey),

  subscribePush: (token: string, subscription: PushSubscriptionJSON): Promise<void> =>
    publicClient.post(`/v1/public/invoices/${token}/push-subscription`, subscription).then(() => undefined),

  unsubscribePush: (token: string, endpoint: string): Promise<void> =>
    publicClient
      .delete(`/v1/public/invoices/${token}/push-subscription`, { params: { endpoint } })
      .then(() => undefined),
}
