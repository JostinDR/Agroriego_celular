'use client'

// Componente principal del mapa de AgroRiego.
//   <AgroRiegoMap modo="editar" />  → página Parcelas (dibujar, editar, eliminar)
//   <AgroRiegoMap modo="ver" />     → página Monitoreo (solo consulta)
import { useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Maximize2, Ruler, Sprout } from 'lucide-react'
import type { Polygon } from 'geojson'
import { useParcelas } from '@/hooks/use-parcelas'
import { calcularSuperficie, formatearHa, formatearM2 } from '@/lib/geo'
import { colorDeParcela } from '@/lib/parcelas'
import type { ComandoVista } from './parcelas-layer'
import { PanelParcela } from './panel-parcela'

// Leaflet necesita `window`: se carga solo en el navegador.
const MapCanvas = dynamic(() => import('./map-canvas').then((m) => m.MapCanvas), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-neutral-600">Cargando mapa…</div>,
})

type Props = {
  modo?: 'ver' | 'editar'
  /** Clases de Tailwind para la altura del mapa. */
  altura?: string
  /** Muestra las tarjetas "Parcelas registradas" y "Superficie total" sobre el mapa. */
  mostrarIndicadores?: boolean
}

type Pendiente = { geometry: Polygon; areaM2: number; areaHa: number }

export function AgroRiegoMap({ modo = 'ver', altura = 'h-[26rem] md:h-[34rem]', mostrarIndicadores = true }: Props) {
  const editable = modo === 'editar'
  const { parcelas, cargando, error, crear, actualizar, eliminar } = useParcelas()
  const [seleccionadaId, setSeleccionadaId] = useState<string | null>(null)
  const [pendiente, setPendiente] = useState<Pendiente | null>(null)
  const [comando, setComando] = useState<ComandoVista | null>(null)

  const seleccionada = parcelas.find((p) => p.id === seleccionadaId) ?? null
  const totalHa = useMemo(() => parcelas.reduce((a, p) => a + p.areaHa, 0), [parcelas])
  const totalM2 = useMemo(() => parcelas.reduce((a, p) => a + p.areaM2, 0), [parcelas])

  const alDibujar = (geometry: Polygon) => setPendiente({ geometry, ...calcularSuperficie(geometry) })

  const guardarNueva = async (nombre: string) => {
    if (!pendiente) return
    const nueva = await crear(nombre, pendiente.geometry)
    if (nueva) {
      setSeleccionadaId(nueva.id)
      setPendiente(null)
    }
  }

  const pedirEliminar = (id: string) => {
    const p = parcelas.find((x) => x.id === id)
    if (p && window.confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`)) eliminar(id)
  }

  return (
    <section className="agroriego-map flex flex-col gap-4">
      {/* Indicadores */}
      {mostrarIndicadores && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Indicador icono={<Sprout className="size-6 text-green-700" />} etiqueta="Parcelas registradas" valor={String(parcelas.length)} />
          <Indicador
            icono={<Ruler className="size-6 text-green-700" />}
            etiqueta="Superficie total"
            valor={formatearHa(totalHa)}
            detalle={formatearM2(totalM2)}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* Mapa */}
        <div className={`relative isolate overflow-hidden rounded-xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)] ${altura}`}>
          <MapCanvas
            parcelas={parcelas}
            cargando={cargando}
            editable={editable}
            seleccionadaId={seleccionada?.id ?? null}
            comando={comando}
            onSeleccionar={setSeleccionadaId}
            onDibujada={alDibujar}
            onGeometriaEditada={(id, geometry) => actualizar(id, { geometry })}
            onEliminar={eliminar}
          />

          {parcelas.length > 1 && (
            <button
              type="button"
              onClick={() => setComando({ tipo: 'todas' })}
              className="absolute right-3 top-3 z-[1000] flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-neutral-800 shadow hover:bg-green-50"
            >
              <Maximize2 className="size-4" /> Ver todas
            </button>
          )}

          {!cargando && parcelas.length === 0 && !pendiente && (
            <div className="pointer-events-none absolute inset-x-3 bottom-8 z-[1000] rounded-lg bg-white/95 px-3 py-2 text-center text-sm text-neutral-700 shadow">
              {editable ? (
                'Usa la herramienta de polígono (arriba a la izquierda) para dibujar tu primera parcela.'
              ) : (
                <>
                  Aún no hay parcelas.{' '}
                  <Link href="/parcelas" className="pointer-events-auto font-medium text-green-700 underline">
                    Registra la primera
                  </Link>
                </>
              )}
            </div>
          )}

          {pendiente && (
            <DialogoNombre
              sugerido={`Parcela ${parcelas.length + 1}`}
              areaM2={pendiente.areaM2}
              areaHa={pendiente.areaHa}
              onGuardar={guardarNueva}
              onCancelar={() => setPendiente(null)}
            />
          )}
        </div>

        {/* Panel lateral */}
        <aside className="flex flex-col gap-4">
          {seleccionada && (
            <PanelParcela
              key={seleccionada.id}
              parcela={seleccionada}
              editable={editable}
              onVer={() => setComando({ tipo: 'parcela', id: seleccionada.id })}
              onRenombrar={(nombre) => actualizar(seleccionada.id, { nombre })}
              onEliminar={() => pedirEliminar(seleccionada.id)}
              onCerrar={() => setSeleccionadaId(null)}
            />
          )}

          {parcelas.length > 0 && (
            <section className="rounded-xl bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
              <h2 className="mb-2 text-sm font-semibold text-neutral-900">Mis parcelas</h2>
              <ul className="flex max-h-64 flex-col gap-1.5 overflow-y-auto">
                {parcelas.map((p, i) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSeleccionadaId(p.id)
                        setComando({ tipo: 'parcela', id: p.id })
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${
                        p.id === seleccionada?.id ? 'border-green-600 bg-green-50' : 'border-neutral-200 hover:bg-neutral-50'
                      }`}
                    >
                      <span className="size-3.5 shrink-0 rounded" style={{ backgroundColor: colorDeParcela(p, i) }} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-neutral-900">{p.nombre}</span>
                        <span className="text-xs text-neutral-600">{formatearHa(p.areaHa)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </section>
  )
}

function Indicador({ icono, etiqueta, valor, detalle }: { icono: React.ReactNode; etiqueta: string; valor: string; detalle?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      {icono}
      <div>
        <p className="text-xs text-neutral-600">{etiqueta}</p>
        <p className="text-xl font-bold text-neutral-900">{valor}</p>
        {detalle && <p className="text-xs text-neutral-600">{detalle}</p>}
      </div>
    </div>
  )
}

function DialogoNombre({
  sugerido,
  areaM2,
  areaHa,
  onGuardar,
  onCancelar,
}: {
  sugerido: string
  areaM2: number
  areaHa: number
  onGuardar: (nombre: string) => void
  onCancelar: () => void
}) {
  const [nombre, setNombre] = useState(sugerido)
  const valido = nombre.trim().length > 0

  return (
    <div className="absolute inset-0 z-[1000] grid place-items-center bg-black/30 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-nueva-parcela"
        onSubmit={(e) => {
          e.preventDefault()
          if (valido) onGuardar(nombre)
        }}
        onKeyDown={(e) => e.key === 'Escape' && onCancelar()}
        className="w-full max-w-sm rounded-xl bg-white p-4 shadow-xl"
      >
        <h3 id="titulo-nueva-parcela" className="font-semibold text-neutral-900">
          Nueva parcela
        </h3>
        <p className="mt-1 text-sm text-neutral-600">
          Superficie calculada: <span className="font-semibold text-neutral-900">{formatearHa(areaHa)}</span> ({formatearM2(areaM2)})
        </p>
        <label htmlFor="nombre-parcela" className="mt-3 block text-sm font-medium text-neutral-800">
          Nombre
        </label>
        <input
          id="nombre-parcela"
          autoFocus
          value={nombre}
          maxLength={60}
          onChange={(e) => setNombre(e.target.value)}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-green-600 focus:outline-none"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onCancelar} className="rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!valido}
            className="rounded-lg bg-green-700 px-3 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
          >
            Guardar parcela
          </button>
        </div>
      </form>
    </div>
  )
}