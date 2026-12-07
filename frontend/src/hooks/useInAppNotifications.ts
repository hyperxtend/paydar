import { useEffect, useRef, useState, useCallback } from 'react'
import { getAccessToken } from '../lib/tokens'
import type { InAppNotificationPayload } from '../types/notification'

/** Live in-app notifications over STOMP/SockJS, newest first, with an unread count for the bell. */
export function useInAppNotifications() {
  const [notifications, setNotifications] = useState<InAppNotificationPayload[]>([])
  const [unreadCount, setUnreadCount]     = useState(0)

  const addNotification = useCallback((payload: InAppNotificationPayload) => {
    setNotifications((prev) => [payload, ...prev].slice(0, 50)) // keep last 50
    setUnreadCount((c) => c + 1)
  }, [])

  const markAllRead = useCallback(() => setUnreadCount(0), [])

  const stompRef = useRef<unknown>(null)

  useEffect(() => {
    const token = getAccessToken()
    if (!token) return

    let active = true

    // Loaded on demand so the websocket libraries stay out of the initial bundle
    Promise.all([
      import('@stomp/stompjs').catch(() => null),
      import('sockjs-client').catch(() => null),
    ]).then(([stompModule, SockJS]) => {
      if (!active || !stompModule || !SockJS) return

      const { Client } = stompModule as typeof import('@stomp/stompjs')
      const client = new Client({
        webSocketFactory: () => new (SockJS as unknown as new (url: string) => WebSocket)('/api/ws'),
        connectHeaders: { Authorization: `Bearer ${token}` },
        reconnectDelay: 5000,
        onConnect: () => {
          client.subscribe('/user/queue/notifications', (msg) => {
            try {
              addNotification(JSON.parse(msg.body) as InAppNotificationPayload)
            } catch {
              // ignore malformed messages
            }
          })
        },
      })

      client.activate()
      stompRef.current = client
    })

    return () => {
      active = false
      const c = stompRef.current as { deactivate?: () => void } | null
      c?.deactivate?.()
    }
  }, [addNotification])

  return { notifications, unreadCount, markAllRead }
}
