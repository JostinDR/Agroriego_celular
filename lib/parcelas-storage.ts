// lib/parcelas-storage.ts
// Capa de almacenamiento. Hoy usa localStorage (pruebas); la interfaz es asíncrona
// a propósito para migrar a Supabase sin tocar los componentes.
//
// Migración a Supabase/PostGIS (esquema sugerido):
//   create table parcelas (
//     id uuid primary key default gen_random_uuid(),
//     user_id uuid references auth.users not null,
//     nombre text not null,
//     geom geometry(Polygon, 4326) not null,
//     area_m2 numeric not null,
//     area_ha numeric not null,
//     created_at timestamptz default now()
//   );
//   -- insertar: ST_SetSRID(ST_GeomFromGeoJSON($1), 4326)
//   -- leer:     ST_AsGeoJSON(geom)::json
// Solo hay que escribir otra implementación de `ParcelasRepository` y cambiar `parcelasRepo`.
import type { Parcela } from '@/lib/parcelas'

export interface ParcelasRepository {
  listar(): Promise<Parcela[]>
  /** Crea o actualiza (por id). */
  guardar(parcela: Parcela): Promise<void>
  eliminar(id: string): Promise<void>
}

const CLAVE = 'agroriego:parcelas:v1'
export const EVENTO_PARCELAS = 'agroriego:parcelas-cambio'

function esValida(p: unknown): p is Parcela {
  const x = p as Parcela
  return (
    !!x &&
    typeof x.id === 'string' &&
    typeof x.nombre === 'string' &&
    x.geometry?.type === 'Polygon' &&
    Array.isArray(x.geometry.coordinates)
  )
}

function leer(): Parcela[] {
  try {
    const raw = localStorage.getItem(CLAVE)
    if (!raw) return []
    const datos = JSON.parse(raw)
    return Array.isArray(datos) ? datos.filter(esValida) : []
  } catch {
    return []
  }
}

function escribir(parcelas: Parcela[]) {
  localStorage.setItem(CLAVE, JSON.stringify(parcelas)) // puede lanzar si no hay espacio
  window.dispatchEvent(new Event(EVENTO_PARCELAS))
}

export const parcelasRepo: ParcelasRepository = {
  async listar() {
    return leer()
  },
  async guardar(parcela) {
    const todas = leer()
    const i = todas.findIndex((p) => p.id === parcela.id)
    if (i >= 0) todas[i] = parcela
    else todas.push(parcela)
    escribir(todas)
  },
  async eliminar(id) {
    escribir(leer().filter((p) => p.id !== id))
  },
}