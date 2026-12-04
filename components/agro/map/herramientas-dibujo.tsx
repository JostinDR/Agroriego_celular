'use client'

// Herramientas de dibujo, edición y borrado (Leaflet-Geoman).
// Las parcelas dibujadas NO se quedan en el mapa: se entregan por onDibujada y
// se vuelven a pintar desde el estado, así hay una sola fuente de verdad.
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import '@geoman-io/leaflet-geoman-free'
import { useMap } from 'react-leaflet'
import type { Feature, Polygon } from 'geojson'

export function HerramientasDibujo({ onDibujada }: { onDibujada: (g: Polygon) => void }) {
  const map = useMap()
  const alDibujar = useRef(onDibujada)

  useEffect(() => {
    alDibujar.current = onDibujada
  })

  useEffect(() => {
    map.pm.setLang('es')
    map.pm.addControls({
      position: 'topleft',
      drawMarker: false,
      drawCircleMarker: false,
      drawPolyline: false,
      drawCircle: false,
      drawText: false,
      drawRectangle: true,
      drawPolygon: true,
      editMode: true,
      removalMode: true,
      dragMode: false,
      cutPolygon: false,
      rotateMode: false,
    })
    map.pm.setGlobalOptions({
      allowSelfIntersection: false,
      pathOptions: { color: '#15803d', fillColor: '#22c55e', fillOpacity: 0.3 },
      templineStyle: { color: '#16a34a' },
      hintlineStyle: { color: '#16a34a', dashArray: [5, 5] },
    })

    const alCrear = (e: L.LeafletEvent) => {
      const capa = (e as unknown as { layer: L.Polygon }).layer
      const feature = capa.toGeoJSON() as Feature<Polygon>
      capa.remove()
      alDibujar.current(feature.geometry)
    }
    map.on('pm:create', alCrear)

    return () => {
      map.off('pm:create', alCrear)
      map.pm.disableDraw()
      map.pm.disableGlobalEditMode()
      map.pm.disableGlobalRemovalMode()
      map.pm.removeControls()
    }
  }, [map])

  return null
}