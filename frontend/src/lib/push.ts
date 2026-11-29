/** Browser-side helpers for Web Push opt-in on the client portal. */

export type PushSupport =
  | 'supported'
  | 'ios-needs-install' // iPhone/iPad in Safari: push only works from a Home Screen app
  | 'insecure'          // push needs HTTPS (or localhost)
  | 'unsupported'

function isIos() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) // iPadOS reports as Mac
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

export function pushSupport(): PushSupport {
  if (!window.isSecureContext) return 'insecure'
  const hasApis = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
  if (isIos() && !isStandalone()) return 'ios-needs-install'
  return hasApis ? 'supported' : 'unsupported'
}

export async function registerServiceWorker() {
  await navigator.serviceWorker.register('/sw.js', { scope: '/' })
  return navigator.serviceWorker.ready
}

export async function currentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration('/')
  return registration ? registration.pushManager.getSubscription() : null
}

/** Asks for permission (must run from a user tap) and subscribes this browser. */
export async function subscribe(vapidPublicKey: string): Promise<PushSubscription> {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new PermissionDeniedError()

  const registration = await registerServiceWorker()
  const existing = await registration.pushManager.getSubscription()
  const key = urlBase64ToUint8Array(vapidPublicKey)

  // A subscription made with an old server key can't receive pushes — replace it
  if (existing && isSubscribedWith(existing, vapidPublicKey)) return existing
  if (existing) await existing.unsubscribe()

  return registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
}

export class PermissionDeniedError extends Error {
  constructor() {
    super('Notification permission was not granted')
  }
}

function urlBase64ToUint8Array(base64Url: string) {
  const padded = base64Url + '='.repeat((4 - (base64Url.length % 4)) % 4)
  const raw = atob(padded.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

/** True when the subscription was made against this server key (i.e. it can still receive our pushes). */
export function isSubscribedWith(subscription: PushSubscription, vapidPublicKey: string) {
  const current = subscription.options.applicationServerKey
  if (!current) return false
  const a = new Uint8Array(current)
  const b = urlBase64ToUint8Array(vapidPublicKey)
  return a.length === b.length && a.every((v, i) => v === b[i])
}
