import { Search, X } from 'lucide-react'
import type { Filtros } from '@/types/historial'
import { TIPOS, TIPOS_LISTA } from './config'
import { hayFiltrosActivos } from './utils'

interface Props {
  filtros: Filtros
  parcelas: string[]
  onCambio: (cambio: Partial<Filtros>) => void
  onLimpiar: () => void
}

const campo =
  'w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus-visible:outline-2 focus-visible:outline-green-700'

export function FiltersBar({ filtros, parcelas, onCambio, onLimpiar }: Props) {
  return (
    <section
      aria-label="Filtros del historial"
      className="mb-6 rounded-2xl bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-neutral-900">Buscar y filtrar</h2>
        {hayFiltrosActivos(filtros) && (
          <button
            type="button"
            onClick={onLimpiar}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-green-800 hover:bg-green-50 focus-visible:outline-2 focus-visible:outline-green-700"
          >
            <X className="size-4" />
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <label className="block lg:col-span-4">
          <span className="mb-1 block text-sm text-neutral-700">Buscar</span>
          <span className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={filtros.busqueda}
              onChange={(e) => onCambio({ busqueda: e.target.value })}
              placeholder="Actividad, parcela o descripción"
              className={`${campo} pl-9`}
            />
          </span>
        </label>

        <label className="block lg:col-span-2">
          <span className="mb-1 block text-sm text-neutral-700">Actividad</span>
          <select
            value={filtros.tipo}
            onChange={(e) => onCambio({ tipo: e.target.value as Filtros['tipo'] })}
            className={campo}
          >
            <option value="todos">Todas</option>
            {TIPOS_LISTA.map((t) => (
              <option key={t} value={t}>
                {TIPOS[t].label}
              </option>
            ))}
          </select>
        </label>

        <label className="block lg:col-span-2">
          <span className="mb-1 block text-sm text-neutral-700">Parcela</span>
          <select value={filtros.parcela} onChange={(e) => onCambio({ parcela: e.target.value })} className={campo}>
            <option value="todas">Todas</option>
            {parcelas.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="block lg:col-span-2">
          <span className="mb-1 block text-sm text-neutral-700">Desde</span>
          <input
            type="date"
            value={filtros.desde}
            max={filtros.hasta || undefined}
            onChange={(e) => onCambio({ desde: e.target.value })}
            className={campo}
          />
        </label>

        <label className="block lg:col-span-2">
          <span className="mb-1 block text-sm text-neutral-700">Hasta</span>
          <input
            type="date"
            value={filtros.hasta}
            min={filtros.desde || undefined}
            onChange={(e) => onCambio({ hasta: e.target.value })}
            className={campo}
          />
        </label>
      </div>
    </section>
  )
}