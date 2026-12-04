'use client'

import type { Actividad } from '@/types/historial'
import { Modal } from './modal'
import { TIPOS } from './config'
import { formatearFecha, formatearHora, formatearLitros } from './utils'

interface Props {
  actividad: Actividad
  onCerrar: () => void
  onEditar: (a: Actividad) => void
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-neutral-500">{etiqueta}</dt>
      <dd className="mt-0.5 text-sm font-medium text-neutral-900">{valor}</dd>
    </div>
  )
}

export function DetailModal({ actividad: a, onCerrar, onEditar }: Props) {
  const { icon: Icon, label, descripcion } = TIPOS[a.tipo]

  return (
    <Modal titulo="Detalles de la actividad" onCerrar={onCerrar}>
      <div className="mb-5 flex items-center gap-3 rounded-xl bg-green-50 p-4">
        <span className="flex size-12 items-center justify-center rounded-xl bg-white text-green-800 shadow-sm">
          <Icon className="size-6" />
        </span>
        <div>
          <p className="font-semibold text-green-900">{label}</p>
          <p className="text-sm text-green-800/80">{descripcion}</p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4">
        <Dato etiqueta="Fecha" valor={formatearFecha(a.fecha)} />
        <Dato etiqueta="Hora" valor={formatearHora(a.hora)} />
        <Dato etiqueta="Parcela" valor={a.parcela} />
        {a.tipo === 'riego' && (
          <Dato etiqueta="Agua utilizada" valor={a.litros != null ? formatearLitros(a.litros) : 'No indicada'} />
        )}
        <div className="col-span-2">
          <Dato etiqueta="Detalles" valor={a.detalles || 'Sin detalles'} />
        </div>
        <Dato etiqueta="Registrado" valor={new Date(a.creado_en).toLocaleString('es-DO')} />
        <Dato etiqueta="Última modificación" valor={new Date(a.actualizado_en).toLocaleString('es-DO')} />
      </dl>

      {a.es_demo && (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Este es un registro de demostración, no una actividad real.
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCerrar}
          className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-green-700"
        >
          Cerrar
        </button>
        <button
          type="button"
          onClick={() => onEditar(a)}
          className="rounded-lg bg-green-800 px-4 py-2 text-sm font-medium text-white hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
        >
          Editar registro
        </button>
      </div>
    </Modal>
  )
}