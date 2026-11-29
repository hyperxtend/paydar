/* Paydar service worker — shows invoice reminders sent via Web Push. */

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data && event.data.text() }
  }

  const title = data.title || 'Paydar'
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || 'You have a payment reminder.',
      icon: '/icon-192.png',
      tag: data.tag,            // a newer reminder for the same invoice replaces the old one
      renotify: Boolean(data.tag),
      data: { url: data.url || '/' },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      // Reuse an open Paydar tab if there is one
      for (const win of windows) {
        if ('focus' in win) {
          return win.navigate(target).then((w) => (w || win).focus())
        }
      }
      return self.clients.openWindow(target)
    }),
  )
})
