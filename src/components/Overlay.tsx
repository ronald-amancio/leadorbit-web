import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

export function Overlay({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])
  return <div className="overlay" role="presentation" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section className={wide ? 'dialog wide-dialog' : 'dialog'} role="dialog" aria-modal="true" aria-label={title}>
      <header><h2>{title}</h2><button aria-label="Close" onClick={onClose}><X/></button></header>
      <div className="dialog-body">{children}</div>
    </section>
  </div>
}

