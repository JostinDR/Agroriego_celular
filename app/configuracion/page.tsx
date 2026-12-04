'use client'

import { useState } from 'react'
import { Plus, Settings, X } from 'lucide-react'
import { PageHeader } from '@/components/agro/page-header'

// ---- Datos de ejemplo (reemplaza por tus parcelas reales cuando las tengas) ----
const PARCELAS = [
  { id: 'p1', nombre: 'Parcela Norte' },
  { id: 'p2', nombre: 'Parcela Sur' },
  { id: 'p3', nombre: 'Parcela Este' },
  { id: 'p4', nombre: 'Parcela Oeste' },
]

const NOTIFICACIONES = [
  { id: 'riego', label: 'Notificaciones de riego', desc: 'Avisar cuando un riego inicie o termine.' },
  { id: 'humedad', label: 'Alertas de humedad baja', desc: 'Avisar cuando la humedad baje del límite establecido.' },
  { id: 'recordatorios', label: 'Recordatorios de actividades', desc: 'Recordar siembras, cosechas y tareas pendientes.' },
  { id: 'temperatura', label: 'Alertas de temperatura', desc: 'Avisar cuando se superen los límites configurados.' },
]

const card = 'rounded-xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)]'

export default function ConfiguracionPage() {
  // 1. Notificaciones y alertas
  const [notifs, setNotifs] = useState<Record<string, boolean>>(
    Object.fromEntries(NOTIFICACIONES.map((n) => [n.id, true]))
  )

  // 2. Preferencias de riego
  const [riegoAutomatico, setRiegoAutomatico] = useState(true)
  const [horarios, setHorarios] = useState<string[]>(['06:00', '18:00'])
  const [duracion, setDuracion] = useState(30)
  const [humedadMin, setHumedadMin] = useState(50)
  const [parcelas, setParcelas] = useState<string[]>(PARCELAS.map((p) => p.id))

  const [guardado, setGuardado] = useState(false)

  const marcarCambio = () => setGuardado(false)

  const toggleParcela = (id: string) => {
    setParcelas((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
    marcarCambio()
  }

  const cambiarHorario = (i: number, valor: string) => {
    setHorarios((prev) => prev.map((h, idx) => (idx === i ? valor : h)))
    marcarCambio()
  }

  const agregarHorario = () => {
    setHorarios((prev) => [...prev, '12:00'])
    marcarCambio()
  }

  const quitarHorario = (i: number) => {
    setHorarios((prev) => prev.filter((_, idx) => idx !== i))
    marcarCambio()
  }

  const guardar = () => {
    // Por ahora solo estado local. Aquí iría la llamada a la API cuando exista.
    console.log({ notifs, riegoAutomatico, horarios, duracion, humedadMin, parcelas })
    setGuardado(true)
  }

  return (
    <div className="mx-auto max-w-6xl pb-24">
      <PageHeader
        icon={<Settings className="size-9" strokeWidth={2.4} />}
        title="Configuración"
        subtitle="Ajusta las preferencias de tu cuenta"
        showTopActions
      />

      {/* ============ 1. Notificaciones y alertas ============ */}
      <h2 className="mb-2 mt-2 text-lg font-bold text-neutral-900">Notificaciones y alertas</h2>
      <div className={`${card} divide-y divide-neutral-100`}>
        {NOTIFICACIONES.map((n) => (
          <label key={n.id} className="flex cursor-pointer items-center justify-between gap-4 p-4">
            <span>
              <span className="block font-semibold text-neutral-900">{n.label}</span>
              <span className="block text-sm text-neutral-600">{n.desc}</span>
            </span>
            <input
              type="checkbox"
              checked={notifs[n.id]}
              onChange={(e) => {
                setNotifs((prev) => ({ ...prev, [n.id]: e.target.checked }))
                marcarCambio()
              }}
              className="size-5 accent-agro-600"
            />
          </label>
        ))}
      </div>

      {/* ============ 2. Preferencias de riego ============ */}
      <h2 className="mb-1 mt-8 text-lg font-bold text-neutral-900">Preferencias de riego</h2>
      <p className="mb-2 text-sm text-neutral-600">
        Establece tus preferencias para el sistema de riego.
      </p>
      <div className={`${card} divide-y divide-neutral-100`}>
        {/* Riego automático */}
        <label className="flex cursor-pointer items-center justify-between gap-4 p-4">
          <span>
            <span className="block font-semibold text-neutral-900">Riego automático</span>
            <span className="block text-sm text-neutral-600">
              Activa el riego según los horarios programados.
            </span>
          </span>
          <input
            type="checkbox"
            checked={riegoAutomatico}
            onChange={(e) => {
              setRiegoAutomatico(e.target.checked)
              marcarCambio()
            }}
            className="size-5 accent-agro-600"
          />
        </label>

        {/* Horarios preferidos */}
        <div className="p-4">
          <span className="block font-semibold text-neutral-900">Horarios preferidos</span>
          <span className="mb-3 block text-sm text-neutral-600">
            Horas del día en las que se prefiere regar.
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {horarios.map((h, i) => (
              <div
                key={i}
                className="flex items-center gap-1 rounded-lg border border-neutral-200 px-2 py-1"
              >
                <input
                  type="time"
                  value={h}
                  disabled={!riegoAutomatico}
                  onChange={(e) => cambiarHorario(i, e.target.value)}
                  className="bg-transparent text-sm text-neutral-900 outline-none disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => quitarHorario(i)}
                  disabled={!riegoAutomatico}
                  aria-label="Quitar horario"
                  className="rounded p-1 text-neutral-500 hover:bg-neutral-100 disabled:opacity-50"
                >
                  <X className="size-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={agregarHorario}
              disabled={!riegoAutomatico}
              className="flex items-center gap-1 rounded-lg border border-dashed border-agro-600 px-3 py-1.5 text-sm font-medium text-agro-600 hover:bg-agro-50 disabled:opacity-50"
            >
              <Plus className="size-4" />
              Agregar
            </button>
          </div>
        </div>

        {/* Duración predeterminada */}
        <div className="flex items-center justify-between gap-4 p-4">
          <span>
            <span className="block font-semibold text-neutral-900">Duración predeterminada</span>
            <span className="block text-sm text-neutral-600">Minutos que dura cada riego.</span>
          </span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={240}
              value={duracion}
              onChange={(e) => {
                setDuracion(Math.max(1, Number(e.target.value) || 1))
                marcarCambio()
              }}
              className="w-20 rounded-lg border border-neutral-200 px-2 py-1.5 text-right text-neutral-900 outline-none focus:border-agro-600"
            />
            <span className="text-sm text-neutral-600">min</span>
          </div>
        </div>

        {/* Nivel mínimo de humedad */}
        <div className="p-4">
          <div className="flex items-center justify-between gap-4">
            <span>
              <span className="block font-semibold text-neutral-900">Nivel mínimo de humedad</span>
              <span className="block text-sm text-neutral-600">
                Por debajo de este valor se activa el riego y las alertas.
              </span>
            </span>
            <span className="text-lg font-bold text-agro-600">{humedadMin}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            step={5}
            value={humedadMin}
            onChange={(e) => {
              setHumedadMin(Number(e.target.value))
              marcarCambio()
            }}
            className="mt-3 w-full accent-agro-600"
          />
        </div>

        {/* Parcelas a las que se aplica */}
        <div className="p-4">
          <span className="block font-semibold text-neutral-900">Parcelas</span>
          <span className="mb-3 block text-sm text-neutral-600">
            Selecciona las parcelas a las que se aplican estas preferencias.
          </span>
          <div className="grid gap-2 sm:grid-cols-2">
            {PARCELAS.map((p) => (
              <label
                key={p.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-neutral-200 px-3 py-2 hover:bg-neutral-50"
              >
                <input
                  type="checkbox"
                  checked={parcelas.includes(p.id)}
                  onChange={() => toggleParcela(p.id)}
                  className="size-5 accent-agro-600"
                />
                <span className="text-neutral-900">{p.nombre}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Guardar */}
      <div className="mt-6 flex items-center justify-end gap-3">
        {guardado && <span className="text-sm font-medium text-agro-600">Cambios guardados</span>}
        <button
          type="button"
          onClick={guardar}
          className="rounded-lg bg-agro-600 px-5 py-2 font-semibold text-white hover:bg-agro-700"
        >
          Guardar cambios
        </button>
      </div>
    </div>
  )
}