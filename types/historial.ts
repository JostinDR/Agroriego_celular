export type TipoActividad =
  | 'riego'
  | 'siembra'
  | 'cosecha'
  | 'fertilizacion'
  | 'plagas'
  | 'mantenimiento'

/** 'real' = registros del usuario · 'demo' = datos ficticios (almacenados aparte) */
export type Fuente = 'real' | 'demo'

export type Periodo = 7 | 30 | 90

/**
 * Los nombres de campo (snake_case) coinciden con las columnas que tendría
 * una tabla `actividades` en PostgreSQL/Supabase, para migrar sin transformar.
 */
export interface Actividad {
  id: string
  tipo: TipoActividad
  /** YYYY-MM-DD (hora local) */
  fecha: string
  /** HH:mm (24 h) */
  hora: string
  parcela: string
  detalles: string
  /** Agua usada, en litros. Solo aplica a riegos. */
  litros: number | null
  es_demo: boolean
  creado_en: string
  actualizado_en: string
}

export type ActividadInput = Pick<
  Actividad,
  'tipo' | 'fecha' | 'hora' | 'parcela' | 'detalles' | 'litros'
>

export interface Filtros {
  tipo: TipoActividad | 'todos'
  parcela: string
  desde: string
  hasta: string
  busqueda: string
}