import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    google?: { accounts: { id: { initialize: (options: Record<string, unknown>) => void; renderButton: (element: HTMLElement, options: Record<string, unknown>) => void } } }
    turnstile?: { render: (element: HTMLElement, options: Record<string, unknown>) => string; remove: (widgetId: string) => void }
  }
}

function loadScript(id: string, src: string) {
  if (document.getElementById(id)) return Promise.resolve()
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.id = id; script.src = src; script.async = true; script.defer = true
    script.onload = () => resolve(); script.onerror = () => reject(new Error('Security provider unavailable.'))
    document.head.appendChild(script)
  })
}

export function GoogleSignIn({ onCredential }: { onCredential: (credential: string) => void }) {
  const container = useRef<HTMLDivElement>(null)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()
  useEffect(() => {
    if (!clientId || !container.current) return
    let active = true
    loadScript('google-identity-services', 'https://accounts.google.com/gsi/client').then(() => {
      if (!active || !container.current || !window.google) return
      window.google.accounts.id.initialize({ client_id: clientId, callback: (response: { credential?: string }) => response.credential && onCredential(response.credential), auto_select: false })
      window.google.accounts.id.renderButton(container.current, { theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with', width: 400 })
    }).catch(() => undefined)
    return () => { active = false }
  }, [clientId, onCredential])
  if (!clientId) return <button className="google-placeholder" type="button" disabled title="Set VITE_GOOGLE_CLIENT_ID to enable Google sign-in">Continue with Google <small>Configuration required</small></button>
  return <div className="google-signin" ref={container}/>
}

export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null)
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim()
  useEffect(() => {
    if (!siteKey || !container.current) return
    let widgetId = ''
    loadScript('cloudflare-turnstile', 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit').then(() => {
      if (!container.current || !window.turnstile) return
      widgetId = window.turnstile.render(container.current, { sitekey: siteKey, theme: 'auto', callback: onToken, 'expired-callback': () => onToken('') })
    }).catch(() => onToken(''))
    return () => { if (widgetId && window.turnstile) window.turnstile.remove(widgetId) }
  }, [onToken, siteKey])
  return siteKey ? <div className="turnstile-widget" ref={container}/> : null
}

