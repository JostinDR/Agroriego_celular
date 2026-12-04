'use client'

import { useMemo, useState } from 'react'
import { CalendarDays, FileSpreadsheet, FileText, FlaskConical, Plus } from 'lucide-react'
import { PageHeader } from '@/components/agro/page-header'
import { useHistorial } from '@/hooks/use-historial'
import type { Actividad, ActividadInput, Filtros, Periodo } from '@/types/historial'
import { ActivitiesTable } from '@/components/agro/historial/activities-table'
import { ActivityChart } from '@/components/agro/historial/activity-chart'
import { ActivityFormModal } from '@/components/agro/historial/activity-form-modal'
import { ConfirmDeleteModal } from '@/components/agro/historial/confirm-delete-modal'
import { DetailModal } from '@/components/agro/historial/detail-modal'
import { FiltersBar } from '@/components/agro/historial/filters-bar'
import { StatsCards } from '@/components/agro/historial/stats-cards'
import { FILAS_POR_PAGINA, PARCELAS_BASE, PERIODOS } from '@/components/agro/historial/config'
import { exportarExcel, exportarPDF } from '@/components/agro/historial/export'
import {
  FILTROS_INICIALES,
  datosGrafica,
  estadisticas,
  filtrar,
  hayFiltrosActivos,
  ordenarRecientes,
  paginar,
} from '@/components/agro/historial/utils'

export default function HistorialPage() {
  const h = useHistorial()
  const esDemo = h.fuente === 'demo'

  const [periodo, setPeriodo] = useState<Periodo>(30)
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_INICIALES)
  const [pagina, setPagina] = useState(1)

  const [detalle, setDetalle] = useState<Actividad | null>(null)
  const [formAbierto, setFormAbierto] = useState(false)
  const [editando, setEditando] = useState<Actividad | null>(null)
  const [aEliminar, setAEliminar] = useState<Actividad | null>(null)
  const [exportando, setExportando] = useState<'pdf' | 'excel' | null>(null)
  const [errorExport, setErrorExport] = useState<string | null>(null)

  const periodoLabel = PERIODOS.find((p) => p.valor === periodo)!.label

  const parcelas = useMemo(
    () => Array.from(new Set([...PARCELAS_BASE, ...h.registros.map((r) => r.parcela)])).sort(),
    [h.registros],
  )
  const stats = useMemo(() => estadisticas(h.registros, periodo), [h.registros, periodo])
  const grafica = useMemo(() => datosGrafica(h.registros, periodo), [h.registros, periodo])
  const filtrados = useMemo(() => ordenarRecientes(filtrar(h.registros, filtros)), [h.registros, filtros])
  const pag = paginar(filtrados, pagina, FILAS_POR_PAGINA)

  const cambiarFiltros = (c: Partial<Filtros>) => {
    setFiltros((f) => ({ ...f, ...c }))
    setPagina(1)
  }
  const limpiarFiltros = () => {
    setFiltros(FILTROS_INICIALES)
    setPagina(1)
  }

  const abrirNuevo = () => {
    setEditando(null)
    setFormAbierto(true)
  }
  const abrirEditar = (a: Actividad) => {
    setDetalle(null)
    setEditando(a)
    setFormAbierto(true)
  }
  const guardar = (datos: ActividadInput) => (editando ? h.actualizar(editando.id, datos) : h.crear(datos))

  const exportar = async (formato: 'pdf' | 'excel') => {
    setExportando(formato)
    setErrorExport(null)
    try {
      await (formato === 'pdf' ? exportarPDF : exportarExcel)(filtrados, filtros, esDemo)
    } catch {
      setErrorExport('No se pudo generar el archivo. Inténtalo de nuevo.')
    } finally {
      setExportando(null)
    }
  }

  const cambiarFuente = (fn: () => void) => {
    limpiarFiltros()
    fn()
  }

  const vacioTotal = h.cargado && h.registros.length === 0
  const sinResultados = h.registros.length > 0 && filtrados.length === 0

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        icon={<CalendarDays className="size-9" strokeWidth={2.4} />}
        title="Historial de Actividades"
        subtitle="Revisa el registro de riegos y actividades"
        action={
          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="periodo">
              Período
            </label>
            <select
              id="periodo"
              value={periodo}
              onChange={(e) => setPeriodo(Number(e.target.value) as Periodo)}
              className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 shadow-sm focus-visible:outline-2 focus-visible:outline-green-700"
            >
              {PERIODOS.map((p) => (
                <option key={p.valor} value={p.valor}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={abrirNuevo}
              className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              <Plus className="size-4" />
              Nueva actividad
            </button>
          </div>
        }
      />

      {esDemo && (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <p className="flex items-center gap-2">
            <FlaskConical className="size-4 shrink-0" />
            Estás viendo datos de demostración. No son registros reales y no se mezclan con los tuyos.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => h.regenerarDemo()}
              className="rounded-lg border border-amber-300 px-3 py-1.5 font-medium hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-amber-700"
            >
              Restablecer demo
            </button>
            <button
              type="button"
              onClick={() => cambiarFuente(h.volverAReales)}
              className="rounded-lg bg-green-800 px-3 py-1.5 font-medium text-white hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              Volver a mis registros
            </button>
          </div>
        </div>
      )}

      {(h.error || errorExport) && (
        <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {h.error ?? errorExport}
        </div>
      )}

      <StatsCards stats={stats} periodoLabel={periodoLabel} />
      <ActivityChart datos={grafica} periodo={periodo} onPeriodo={setPeriodo} />
      <FiltersBar filtros={filtros} parcelas={parcelas} onCambio={cambiarFiltros} onLimpiar={limpiarFiltros} />

      <section aria-label="Registros" className="rounded-2xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">Registros</h2>
            <p className="text-sm text-neutral-500">
              {filtrados.length} {filtrados.length === 1 ? 'resultado' : 'resultados'}
              {hayFiltrosActivos(filtros) && ' con los filtros aplicados'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => exportar('pdf')}
              disabled={filtrados.length === 0 || exportando !== null}
              className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-green-700"
            >
              <FileText className="size-4 text-green-800" />
              {exportando === 'pdf' ? 'Generando…' : 'Descargar PDF'}
            </button>
            <button
              type="button"
              onClick={() => exportar('excel')}
              disabled={filtrados.length === 0 || exportando !== null}
              className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-green-700"
            >
              <FileSpreadsheet className="size-4 text-green-800" />
              {exportando === 'excel' ? 'Generando…' : 'Exportar Excel'}
            </button>
          </div>
        </div>

        {vacioTotal ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="font-medium text-neutral-900">Aún no hay actividades registradas</p>
            <p className="max-w-md text-sm text-neutral-600">
              Registra tu primera actividad para ver estadísticas y gráficas. También puedes explorar el módulo con datos
              de demostración.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={abrirNuevo}
                className="rounded-lg bg-green-800 px-4 py-2 text-sm font-medium text-white hover:bg-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              >
                Registrar actividad
              </button>
              {!esDemo && (
                <button
                  type="button"
                  onClick={() => cambiarFuente(h.verDemo)}
                  className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-green-700"
                >
                  Ver datos de demostración
                </button>
              )}
            </div>
          </div>
        ) : sinResultados ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="font-medium text-neutral-900">Ningún registro coincide con los filtros</p>
            <button
              type="button"
              onClick={limpiarFiltros}
              className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-green-700"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <ActivitiesTable
            registros={pag.items}
            total={filtrados.length}
            inicio={pag.inicio}
            pagina={pag.actual}
            totalPaginas={pag.totalPaginas}
            onPagina={setPagina}
            onVer={setDetalle}
            onEditar={abrirEditar}
            onEliminar={setAEliminar}
          />
        )}
      </section>

      {!esDemo && !vacioTotal && (
        <p className="mt-4 text-center text-sm text-neutral-500">
          <button
            type="button"
            onClick={() => cambiarFuente(h.verDemo)}
            className="font-medium text-green-800 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-green-700"
          >
            Ver datos de demostración
          </button>
        </p>
      )}

      {detalle && <DetailModal actividad={detalle} onCerrar={() => setDetalle(null)} onEditar={abrirEditar} />}

      {formAbierto && (
        <ActivityFormModal
          registro={editando}
          parcelas={parcelas}
          onGuardar={guardar}
          onCerrar={() => setFormAbierto(false)}
        />
      )}

      {aEliminar && (
        <ConfirmDeleteModal
          actividad={aEliminar}
          onCerrar={() => setAEliminar(null)}
          onConfirmar={() => {
            if (h.eliminar(aEliminar.id)) setAEliminar(null)
          }}
        />
      )}
    </div>
  )
}