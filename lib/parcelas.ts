// lib/parcelas.ts
// Modelo de datos de una parcela. La geometría es GeoJSON (WGS84, [lng, lat]),
// lista para guardarse tal cual en PostGIS (geometry(Polygon, 4326)).
import type { Polygon } from 'geojson'

export type Sensor = {
  id: string
  tipo: 'suelo' | 'caudal' | 'ambiente'
  activo: boolean
}

export type Parcela = {
  id: string
  nombre: string
  geometry: Polygon
  areaM2: number
  areaHa: number
  creadaEn: string // ISO 8601
  color?: string
  // Datos de monitoreo: opcionales, se llenarán cuando conectes los sensores.
  temperaturaSuelo?: number // °C
  litrosAgua?: number // litros usados en el rango seleccionado
  sensores?: Sensor[]
}

// Verdes y tonos afines al diseño de AgroRiego. Cada parcela nueva toma el siguiente.
export const PALETA_PARCELAS = [
  '#16a34a',
  '#0d9488',
  '#65a30d',
  '#059669',
  '#4d7c0f',
  '#14b8a6',
  '#22c55e',
  '#15803d',
]

export const colorDeParcela = (p: Parcela, i: number) =>
  p.color ?? PALETA_PARCELAS[i % PALETA_PARCELAS.length]

export const HUMEDAD_AMBIENTAL = 68 // % (reemplazar por lectura real)