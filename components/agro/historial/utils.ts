import type { Actividad, Filtros, Periodo, TipoActividad } from '@/types/historial'
import { TIPOS } from './config'

const pad = (n: number) => String(n).padStart(2, '0')

export function aISO(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
export const hoyISO = () => aISO(new Date())
export function haceDiasISO(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return aISO(d)
}
export const horaActual = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 2025-03-24 → 24/03/2025 */
export const formatearFecha = (f: string) => f.split('-').reverse().join('/')

/** 18:00 → 06:00 PM */
export function formatearHora(h: string) {
  const [H, M] = h.split(':').map(Number)
  const sufijo = H >= 12 ? 'PM' : 'AM'
  return `${pad(H % 12 || 12)}:${pad(M)} ${sufijo}`
}

export const formatearLitros = (l: number) => `${l.toLocaleString('es-DO')} L`

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

const claveOrden = (a: Actividad) => `${a.fecha}T${a.hora}`

export const ordenarRecientes = (lista: Actividad[]) =>
  [...lista].sort((a, b) => claveOrden(b).localeCompare(claveOrden(a)))

export const FILTROS_INICIALES: Filtros = {
  tipo: 'todos',
  parcela: 'todas',
  desde: '',
  hasta: '',
  busqueda: '',
}

export const hayFiltrosActivos = (f: Filtros) =>
  f.tipo !== 'todos' || f.parcela !== 'todas' || !!f.desde || !!f.hasta || !!f.busqueda.trim()

/** Aplica todos los filtros a la vez (AND). */
export function filtrar(lista: Actividad[], f: Filtros): Actividad[] {
  const q = normalizar(f.busqueda)
  return lista.filter((a) => {
    if (f.tipo !== 'todos' && a.tipo !== f.tipo) return false
    if (f.parcela !== 'todas' && a.parcela !== f.parcela) return false
    if (f.desde && a.fecha < f.desde) return false
    if (f.hasta && a.fecha > f.hasta) return false
    if (q) {
      const texto = normalizar(`${TIPOS[a.tipo].label} ${a.detalles} ${a.parcela}`)
      if (!texto.includes(q)) return false
    }
    return true
  })
}

function enPeriodo(lista: Actividad[], periodo: Periodo) {
  const desde = haceDiasISO(periodo - 1)
  const hasta = hoyISO()
  return lista.filter((a) => a.fecha >= desde && a.fecha <= hasta)
}

export interface Estadisticas {
  riegos: number
  siembras: number
  litros: number
  ultima: Actividad | null
}

export function estadisticas(lista: Actividad[], periodo: Periodo): Estadisticas {
  const p = enPeriodo(lista, periodo)
  const riegos = p.filter((a) => a.tipo === 'riego')
  return {
    riegos: riegos.length,
    siembras: p.filter((a) => a.tipo === 'siembra').length,
    litros: riegos.reduce((s, a) => s + (a.litros ?? 0), 0),
    ultima: lista.length ? ordenarRecientes(lista)[0] : null,
  }
}

export const TIPOS_GRAFICA: TipoActividad[] = ['riego', 'siembra', 'cosecha', 'fertilizacion']

export function datosGrafica(lista: Actividad[], periodo: Periodo) {
  const p = enPeriodo(lista, periodo)
  return TIPOS_GRAFICA.map((tipo) => ({
    tipo,
    nombre: TIPOS[tipo].label,
    cantidad: p.filter((a) => a.tipo === tipo).length,
  }))
}

export function paginar<T>(items: T[], pagina: number, tamano: number) {
  const totalPaginas = Math.max(1, Math.ceil(items.length / tamano))
  const actual = Math.min(Math.max(1, pagina), totalPaginas)
  const inicio = (actual - 1) * tamano
  return { items: items.slice(inicio, inicio + tamano), actual, totalPaginas, inicio }
}

/** Texto legible de los filtros activos (para PDF). */
export function resumenFiltros(f: Filtros): string {
  const partes: string[] = []
  if (f.tipo !== 'todos') partes.push(`Actividad: ${TIPOS[f.tipo].label}`)
  if (f.parcela !== 'todas') partes.push(`Parcela: ${f.parcela}`)
  if (f.desde) partes.push(`Desde: ${formatearFecha(f.desde)}`)
  if (f.hasta) partes.push(`Hasta: ${formatearFecha(f.hasta)}`)
  if (f.busqueda.trim()) partes.push(`Búsqueda: "${f.busqueda.trim()}"`)
  return partes.length ? partes.join('  |  ') : 'Sin filtros (todos los registros)'
}