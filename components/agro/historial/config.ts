import { Bug, Droplets, FlaskConical, Sprout, Wheat, Wrench, type LucideIcon } from 'lucide-react'
import type { Periodo, TipoActividad } from '@/types/historial'

export interface TipoConfig {
  label: string
  descripcion: string
  placeholder: string
  icon: LucideIcon
}

export const TIPOS: Record<TipoActividad, TipoConfig> = {
  riego: {
    label: 'Riego realizado',
    descripcion: 'Aplicación de agua en la parcela.',
    placeholder: '30 min • 80% humedad',
    icon: Droplets,
  },
  siembra: {
    label: 'Siembra registrada',
    descripcion: 'Cultivo sembrado en la parcela.',
    placeholder: 'Maíz',
    icon: Sprout,
  },
  cosecha: {
    label: 'Cosecha realizada',
    descripcion: 'Recolección de cultivo y cantidad obtenida.',
    placeholder: 'Maíz • 120 kg',
    icon: Wheat,
  },
  fertilizacion: {
    label: 'Fertilización aplicada',
    descripcion: 'Producto y dosis aplicada al cultivo.',
    placeholder: 'NPK 15-15-15',
    icon: FlaskConical,
  },
  plagas: {
    label: 'Control de plagas',
    descripcion: 'Tratamiento preventivo o correctivo contra plagas.',
    placeholder: 'Aplicación preventiva',
    icon: Bug,
  },
  mantenimiento: {
    label: 'Mantenimiento de equipos',
    descripcion: 'Revisión o reparación de bombas, mangueras o sensores.',
    placeholder: 'Revisión de bomba',
    icon: Wrench,
  },
}

export const TIPOS_LISTA = Object.keys(TIPOS) as TipoActividad[]

/** Parcelas sugeridas. Reemplazar por la lista real cuando exista el módulo de parcelas. */
export const PARCELAS_BASE = ['Parcela Norte', 'Parcela Sur', 'Parcela Este', 'Parcela Oeste']

export const PERIODOS: { valor: Periodo; label: string }[] = [
  { valor: 7, label: 'Últimos 7 días' },
  { valor: 30, label: 'Últimos 30 días' },
  { valor: 90, label: 'Últimos 90 días' },
]

export const FILAS_POR_PAGINA = 8