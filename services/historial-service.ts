/**
 * Capa de almacenamiento del historial (localStorage).
 *
 * Los componentes NUNCA tocan localStorage: todo pasa por aquí.
 * Para migrar a Supabase/PostgreSQL basta con reimplementar estas funciones
 * (hacerlas async) manteniendo la misma firma; la UI no cambia.
 *
 * Los datos reales y los de demostración viven en claves distintas para
 * que nunca se mezclen.
 */
import type { Actividad, ActividadInput, Fuente } from '@/types/historial'
import { generarDatosDemo } from './historial-demo'

const CLAVES: Record<Fuente, string> = {
  real: 'agroriego:historial:v1',
  demo: 'agroriego:historial-demo:v1',
}

function leer(fuente: Fuente): Actividad[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(CLAVES[fuente])
    if (!raw) return []
    const data: unknown = JSON.parse(raw)
    return Array.isArray(data) ? (data as Actividad[]) : []
  } catch {
    return []
  }
}

function escribir(fuente: Fuente, lista: Actividad[]) {
  try {
    window.localStorage.setItem(CLAVES[fuente], JSON.stringify(lista))
  } catch {
    throw new Error('No se pudo guardar en este navegador. Revisa el espacio disponible o el modo privado.')
  }
}

function nuevoId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export const historialService = {
  listar(fuente: Fuente): Actividad[] {
    return leer(fuente)
  },

  obtener(fuente: Fuente, id: string): Actividad | undefined {
    return leer(fuente).find((a) => a.id === id)
  },

  crear(fuente: Fuente, datos: ActividadInput): Actividad {
    const ahora = new Date().toISOString()
    const nueva: Actividad = {
      ...datos,
      id: nuevoId(),
      es_demo: fuente === 'demo',
      creado_en: ahora,
      actualizado_en: ahora,
    }
    escribir(fuente, [...leer(fuente), nueva])
    return nueva
  },

  actualizar(fuente: Fuente, id: string, datos: ActividadInput): Actividad {
    const lista = leer(fuente)
    const i = lista.findIndex((a) => a.id === id)
    if (i === -1) throw new Error('El registro ya no existe.')
    const actualizada: Actividad = { ...lista[i], ...datos, actualizado_en: new Date().toISOString() }
    lista[i] = actualizada
    escribir(fuente, lista)
    return actualizada
  },

  eliminar(fuente: Fuente, id: string): void {
    escribir(fuente, leer(fuente).filter((a) => a.id !== id))
  },

  // --- Datos de demostración (clave aparte) ---
  existeDemo(): boolean {
    return typeof window !== 'undefined' && window.localStorage.getItem(CLAVES.demo) !== null
  },

  /** Crea (o recrea) el conjunto de demostración. No toca los registros reales. */
  generarDemo(): void {
    escribir('demo', generarDatosDemo())
  },
}