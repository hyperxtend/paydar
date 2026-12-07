import { useState } from 'react'

/** Copies the client-facing invoice link; `copied` stays true briefly for button feedback. */
export function useShareLink(shareToken?: string) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    if (!shareToken) return
    const url = `${window.location.origin}/invoice/${shareToken}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return { copied, copy }
}
