'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  titulo: string
  onCerrar: () => void
  children: ReactNode
  ancho?: string
}

/** Se monta solo cuando está abierto (el padre lo renderiza condicionalmente). */
export function Modal({ titulo, onCerrar, children, ancho = 'max-w-lg' }: ModalProps) {
  const tituloId = useId()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const overflowPrevio = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    document.addEventListener('keydown', onKey)
    panel.current?.focus()
    return () => {
      document.body.style.overflow = overflowPrevio
      document.removeEventListener('keydown', onKey)
    }
  }, [onCerrar])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-neutral-900/40" onClick={onCerrar} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        tabIndex={-1}
        className={`relative max-h-[92vh] w-full ${ancho} overflow-y-auto rounded-t-2xl bg-white p-6 shadow-[0_8px_32px_rgba(0,0,0,0.18)] outline-none sm:rounded-2xl`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={tituloId} className="text-lg font-semibold text-neutral-900">
            {titulo}
          </h2>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-green-700"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}