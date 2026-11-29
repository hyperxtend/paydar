import { useEffect, useState } from 'react'
import { publicApi } from '../api/public'
import {
  PermissionDeniedError,
  currentSubscription,
  isSubscribedWith,
  pushSupport,
  subscribe,
} from '../lib/push'

type State = 'loading' | 'off' | 'on' | 'working' | 'blocked' | 'ios-needs-install' | 'unavailable'

/**
 * Client-portal card that lets the invoice recipient get payment reminders as
 * push notifications on this device.
 */
export default function PushOptIn({ token, organisationName }: { token: string; organisationName: string }) {
  const [state, setState] = useState<State>('loading')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const set = (s: State) => { if (!cancelled) setState(s) }

    const support = pushSupport()
    if (support === 'ios-needs-install') return set('ios-needs-install')
    if (support !== 'supported') return set('unavailable')
    if (Notification.permission === 'denied') return set('blocked')

    ;(async () => {
      try {
        const [sub, key] = await Promise.all([currentSubscription(), publicApi.getVapidPublicKey()])
        if (sub && isSubscribedWith(sub, key)) {
          // Re-register quietly so the server always knows about this device for this client
          await publicApi.subscribePush(token, sub.toJSON())
          set('on')
        } else {
          set('off')
        }
      } catch {
        set('off')
      }
    })()

    return () => { cancelled = true }
  }, [token])

  async function enable() {
    setError(null)
    setState('working')
    try {
      const key = await publicApi.getVapidPublicKey()
      const sub = await subscribe(key)
      await publicApi.subscribePush(token, sub.toJSON())
      setState('on')
    } catch (e) {
      if (e instanceof PermissionDeniedError) {
        setState(Notification.permission === 'denied' ? 'blocked' : 'off')
      } else {
        setError("Couldn't turn on reminders. Please try again.")
        setState('off')
      }
    }
  }

  async function disable() {
    setError(null)
    setState('working')
    try {
      const sub = await currentSubscription()
      if (sub) {
        await publicApi.unsubscribePush(token, sub.endpoint)
        await sub.unsubscribe()
      }
      setState('off')
    } catch {
      setError("Couldn't turn off reminders. Please try again.")
      setState('on')
    }
  }

  if (state === 'loading' || state === 'unavailable') return null

  return (
    <div className="card p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${state === 'on' ? 'bg-green-100 text-green-700' : 'bg-indigo-50 text-indigo-600'}`}>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="font-medium text-gray-900">
            {state === 'on' ? 'Reminders are on for this device' : 'Get reminders on this device'}
          </p>
          <p className="text-sm text-gray-500 mt-0.5">
            {state === 'on' && `You'll get a notification when ${organisationName} sends a payment reminder.`}
            {(state === 'off' || state === 'working') && `${organisationName} can notify you here when a payment is due.`}
            {state === 'blocked' && 'Notifications are blocked for this site. Allow them in your browser settings, then reload.'}
            {state === 'ios-needs-install' && (
              <>On iPhone, tap <span className="font-medium text-gray-700">Share</span> → <span className="font-medium text-gray-700">Add to Home Screen</span>, then open Paydar from your Home Screen to turn on reminders.</>
            )}
          </p>
          {error && <p role="alert" className="text-sm text-red-600 mt-1">{error}</p>}
        </div>
      </div>

      {(state === 'off' || state === 'working' || state === 'on') && (
        <button
          type="button"
          onClick={state === 'on' ? disable : enable}
          disabled={state === 'working'}
          className={`flex-shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
            state === 'on'
              ? 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {state === 'working' ? 'One moment…' : state === 'on' ? 'Turn off' : 'Turn on reminders'}
        </button>
      )}
    </div>
  )
}
