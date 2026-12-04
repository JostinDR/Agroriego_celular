// lib/geo.ts — cálculos geográficos con Turf.js
import { area, centroid } from '@turf/turf'
import type { Polygon } from 'geojson'

/** Vista inicial: República Dominicana. */
export const CENTRO_RD: [number, number] = [18.7357, -70.1627]
export const ZOOM_RD = 8

export function calcularSuperficie(geometry: Polygon) {
  const m2 = area(geometry)
  return {
    areaM2: Math.round(m2),
    areaHa: Math.round(m2) / 10000,
  }
}

export function centroDe(geometry: Polygon) {
  const [lng, lat] = centroid(geometry).geometry.coordinates
  return { lat, lng }
}

export const formatearM2 = (n: number) => `${n.toLocaleString('es-DO')} m²`

export const formatearHa = (n: number) =>
  `${n.toLocaleString('es-DO', { maximumFractionDigits: n < 1 ? 4 : 2 })} ha`