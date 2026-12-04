'use client'

// Detalle de la parcela seleccionada.
import { useState } from 'react'
import { Crosshair, Trash2, X } from 'lucide-react'
import type { Parcela } from '@/lib/parcelas'
import { centroDe, formatearHa, formatearM2 } from '@/lib/geo'

type Props = {
  parcela: Parcela
  editable: boolean
  onVer: () => void
  onRenombrar: (nombre: string) => void
  onEliminar: () => void
  onCerrar: () => void
}

export function PanelParcela({ parcela, editable, onVer, onRenombrar, onEliminar, onCerrar }: Props) {
  const [nombre, setNombre] = useState(parcela.nombre)
  const { lat, lng } = centroDe(parcela.geometry)

  const confirmarNombre = () => {
    const limpio = nombre.trim()
    if (!limpio) return setNombre(parcela.nombre)
    if (limpio !== parcela.nombre) onRenombrar(limpio)
  }

  return (
    <section className="rounded-xl bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <header className="mb-3 flex items-start justify-between gap-2">
        {editable ? (
          <input
            aria-label="Nombre de la parcela"
            value={nombre}
            maxLength={60}
            onChange={(e) => setNombre(e.target.value)}
            onBlur={confirmarNombre}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="min-w-0 flex-1 rounded-md border border-transparent px-1 py-0.5 font-semibold text-neutral-900 hover:border-neutral-200 focus:border-green-600 focus:outline-none"
          />
        ) : (
          <h2 className="font-semibold text-neutral-900">{parcela.nombre}</h2>
        )}
        <button type="button" onClick={onCerrar} aria-label="Cerrar detalle" className="rounded p-1 text-neutral-500 hover:bg-neutral-100">
          <X className="size-4" />
        </button>
      </header>

      <dl className="flex flex-col gap-2 text-sm">
        <Dato etiqueta="Superficie" valor={`${formatearHa(parcela.areaHa)} (${formatearM2(parcela.areaM2)})`} />
        <Dato etiqueta="Ubicación" valor={`${lat.toFixed(5)}, ${lng.toFixed(5)}`} />
        <Dato
          etiqueta="Registrada"
          valor={new Date(parcela.creadaEn).toLocaleDateString('es-DO', { dateStyle: 'long' })}
        />
      </dl>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onVer}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-green-700 px-3 py-2 text-sm font-medium text-white hover:bg-green-800"
        >
          <Crosshair className="size-4" /> Ver en el mapa
        </button>
        {editable && (
          <button
            type="button"
            onClick={onEliminar}
            aria-label="Eliminar parcela"
            className="rounded-lg border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
    </section>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-neutral-600">{etiqueta}</dt>
      <dd className="font-medium text-neutral-900">{valor}</dd>
    </div>
  )
}