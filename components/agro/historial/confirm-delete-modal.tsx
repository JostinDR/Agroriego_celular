'use client'

import type { Actividad } from '@/types/historial'
import { Modal } from './modal'
import { TIPOS } from './config'
import { formatearFecha, formatearHora } from './utils'

interface Props {
  actividad: Actividad
  onConfirmar: () => void
  onCerrar: () => void
}

export function ConfirmDeleteModal({ actividad: a, onConfirmar, onCerrar }: Props) {
  return (
    <Modal titulo="Eliminar registro" onCerrar={onCerrar} ancho="max-w-md">
      <p className="text-sm text-neutral-700">
        Se eliminará <strong>{TIPOS[a.tipo].label}</strong> en {a.parcela} del {formatearFecha(a.fecha)} a las{' '}
        {formatearHora(a.hora)}. Esta acción no se puede deshacer.
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCerrar}
          className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-green-700"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirmar}
          className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
        >
          Eliminar registro
        </button>
      </div>
    </Modal>
  )
}