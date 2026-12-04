import { ChevronLeft, ChevronRight, Eye, Pencil, Trash2 } from 'lucide-react'
import type { Actividad } from '@/types/historial'
import { TIPOS } from './config'
import { formatearFecha, formatearHora } from './utils'

interface Props {
  registros: Actividad[]
  total: number
  inicio: number
  pagina: number
  totalPaginas: number
  onPagina: (p: number) => void
  onVer: (a: Actividad) => void
  onEditar: (a: Actividad) => void
  onEliminar: (a: Actividad) => void
}

const btnAccion =
  'rounded-lg p-2 text-neutral-600 hover:bg-green-50 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-green-700'

export function ActivitiesTable({
  registros,
  total,
  inicio,
  pagina,
  totalPaginas,
  onPagina,
  onVer,
  onEditar,
  onEliminar,
}: Props) {
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-neutral-50 text-neutral-900">
            <tr>
              {['Fecha', 'Hora', 'Actividad', 'Parcela', 'Detalles', 'Acciones'].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className={`px-4 py-3 font-semibold ${h === 'Acciones' ? 'text-right' : ''}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-neutral-800">
            {registros.map((a) => {
              const { icon: Icon, label } = TIPOS[a.tipo]
              return (
                <tr key={a.id} className="hover:bg-green-50/40">
                  <td className="px-4 py-3.5">{formatearFecha(a.fecha)}</td>
                  <td className="px-4 py-3.5">{formatearHora(a.hora)}</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-green-50 text-green-800">
                        <Icon className="size-4" />
                      </span>
                      {label}
                      {a.es_demo && (
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800">
                          Demo
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">{a.parcela}</td>
                  <td className="max-w-[260px] truncate px-4 py-3.5">{a.detalles || '—'}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-1">
                      <button type="button" className={btnAccion} onClick={() => onVer(a)} aria-label={`Ver detalles: ${label}, ${formatearFecha(a.fecha)}`}>
                        <Eye className="size-4" />
                      </button>
                      <button type="button" className={btnAccion} onClick={() => onEditar(a)} aria-label={`Editar: ${label}, ${formatearFecha(a.fecha)}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        className={`${btnAccion} hover:!bg-red-50 hover:!text-red-700`}
                        onClick={() => onEliminar(a)}
                        aria-label={`Eliminar: ${label}, ${formatearFecha(a.fecha)}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {totalPaginas > 1 && (
        <nav
          aria-label="Paginación"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 px-4 py-3 text-sm text-neutral-700"
        >
          <p>
            Mostrando {inicio + 1}–{inicio + registros.length} de {total}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPagina(pagina - 1)}
              disabled={pagina <= 1}
              aria-label="Página anterior"
              className="rounded-lg border border-neutral-200 p-2 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-green-700"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span>
              Página {pagina} de {totalPaginas}
            </span>
            <button
              type="button"
              onClick={() => onPagina(pagina + 1)}
              disabled={pagina >= totalPaginas}
              aria-label="Página siguiente"
              className="rounded-lg border border-neutral-200 p-2 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-green-700"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </nav>
      )}
    </>
  )
}