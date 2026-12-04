'use client'

import { useState, type FormEvent } from 'react'
import type { Actividad, ActividadInput, TipoActividad } from '@/types/historial'
import { Modal } from './modal'
import { TIPOS, TIPOS_LISTA } from './config'
import { horaActual, hoyISO } from './utils'

interface Props {
  /** Si viene, se edita; si no, se crea. */
  registro: Actividad | null
  parcelas: string[]
  onGuardar: (datos: ActividadInput) => boolean
  onCerrar: () => void
}

const campo =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm text-neutral-800 focus-visible:outline-2 focus-visible:outline-green-700'

export function ActivityFormModal({ registro, parcelas, onGuardar, onCerrar }: Props) {
  const [tipo, setTipo] = useState<TipoActividad>(registro?.tipo ?? 'riego')
  const [fecha, setFecha] = useState(registro?.fecha ?? hoyISO())
  const [hora, setHora] = useState(registro?.hora ?? horaActual())
  const [parcela, setParcela] = useState(registro?.parcela ?? '')
  const [detalles, setDetalles] = useState(registro?.detalles ?? '')
  const [litros, setLitros] = useState(registro?.litros != null ? String(registro.litros) : '')
  const [errores, setErrores] = useState<Record<string, string>>({})

  const editando = registro !== null
  const cfg = TIPOS[tipo]

  function enviar(e: FormEvent) {
    e.preventDefault()
    const err: Record<string, string> = {}
    if (!fecha) err.fecha = 'Elige una fecha.'
    if (!hora) err.hora = 'Elige una hora.'
    if (!parcela.trim()) err.parcela = 'Indica la parcela.'
    if (tipo === 'riego' && litros !== '' && (Number.isNaN(Number(litros)) || Number(litros) < 0)) {
      err.litros = 'Escribe un número igual o mayor que 0.'
    }
    setErrores(err)
    if (Object.keys(err).length) return

    const ok = onGuardar({
      tipo,
      fecha,
      hora,
      parcela: parcela.trim(),
      detalles: detalles.trim(),
      litros: tipo === 'riego' && litros !== '' ? Number(litros) : null,
    })
    if (ok) onCerrar()
  }

  const borde = (k: string) => (errores[k] ? 'border-red-400' : 'border-neutral-200')
  const msg = (k: string) =>
    errores[k] ? (
      <span role="alert" className="mt-1 block text-xs text-red-700">
        {errores[k]}
      </span>
    ) : null

  return (
    <Modal titulo={editando ? 'Editar actividad' : 'Registrar actividad'} onCerrar={onCerrar}>
      <form onSubmit={enviar} noValidate className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm text-neutral-700">Tipo de actividad</span>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoActividad)}
            className={`${campo} border-neutral-200`}
          >
            {TIPOS_LISTA.map((t) => (
              <option key={t} value={t}>
                {TIPOS[t].label}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-neutral-500">{cfg.descripcion}</span>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-neutral-700">Fecha</span>
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={`${campo} ${borde('fecha')}`} />
          {msg('fecha')}
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-neutral-700">Hora</span>
          <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className={`${campo} ${borde('hora')}`} />
          {msg('hora')}
        </label>

        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm text-neutral-700">Parcela</span>
          <input
            list="lista-parcelas"
            value={parcela}
            onChange={(e) => setParcela(e.target.value)}
            placeholder="Elige o escribe una parcela"
            className={`${campo} ${borde('parcela')}`}
          />
          <datalist id="lista-parcelas">
            {parcelas.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          {msg('parcela')}
        </label>

        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm text-neutral-700">Detalles</span>
          <textarea
            value={detalles}
            onChange={(e) => setDetalles(e.target.value)}
            rows={3}
            placeholder={`Ej.: ${cfg.placeholder}`}
            className={`${campo} border-neutral-200`}
          />
        </label>

        {tipo === 'riego' && (
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-sm text-neutral-700">Agua utilizada (litros)</span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              value={litros}
              onChange={(e) => setLitros(e.target.value)}
              placeholder="Ej.: 750"
              className={`${campo} ${borde('litros')}`}
            />
            {msg('litros')}
          </label>
        )}

        <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-green-700"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-lg bg-green-800 px-4 py-2 text-sm font-medium text-white hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            {editando ? 'Guardar cambios' : 'Registrar actividad'}
          </button>
        </div>
      </form>
    </Modal>
  )
}