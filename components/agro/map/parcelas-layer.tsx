'use client'

// Pinta las parcelas como polígonos y mantiene el mapa ajustado a ellas.
// Trabaja de forma imperativa con Leaflet para que Geoman pueda editar/eliminar
// las capas y para actualizar solo lo que cambió (sin repintar todo).
import { useCallback, useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { useMap } from 'react-leaflet'
import type { Feature, Polygon } from 'geojson'
import { colorDeParcela, type Parcela } from '@/lib/parcelas'
import { CENTRO_RD, ZOOM_RD } from '@/lib/geo'

export type ComandoVista = { tipo: 'todas' } | { tipo: 'parcela'; id: string }

type Props = {
  parcelas: Parcela[]
  cargando: boolean
  seleccionadaId: string | null
  comando: ComandoVista | null
  onSeleccionar: (id: string | null) => void
  onGeometriaEditada: (id: string, geometry: Polygon) => void
  onEliminar: (id: string) => void
}

const MARGEN: L.PointTuple = [48, 48]
const ZOOM_MAX_AJUSTE = 17 // evita zoom excesivo con parcelas pequeñas o únicas

function estilo(p: Parcela, i: number, seleccionada: boolean): L.PathOptions {
  const color = colorDeParcela(p, i)
  return seleccionada
    ? { color: '#052e16', weight: 3, fillColor: color, fillOpacity: 0.6 }
    : { color, weight: 2, fillColor: color, fillOpacity: 0.3 }
}

function etiqueta(nombre: string) {
  // textContent evita inyectar HTML desde el nombre que escribe el usuario
  const el = document.createElement('span')
  el.textContent = nombre
  return el
}

function herramientaActiva(map: L.Map) {
  const pm = map.pm
  return !!pm && (pm.globalDrawModeEnabled() || pm.globalEditModeEnabled() || pm.globalRemovalModeEnabled())
}

export function ParcelasLayer(props: Props) {
  const { parcelas, cargando, seleccionadaId, comando } = props
  const map = useMap()
  const [grupo] = useState(() => L.featureGroup())
  const capas = useRef(new Map<string, L.Polygon>())
  const firmas = useRef(new Map<string, string>())
  const [revision, setRevision] = useState(0)

  // Callbacks y datos recientes sin re-crear capas
  const ref = useRef(props)
  useEffect(() => {
    ref.current = props
  })

  const ajustar = useCallback(() => {
    const limites = grupo.getBounds()
    if (limites.isValid()) map.fitBounds(limites, { padding: MARGEN, maxZoom: ZOOM_MAX_AJUSTE })
  }, [map, grupo])

  // Montaje del grupo de capas
  useEffect(() => {
    grupo.addTo(map)
    return () => {
      grupo.clearLayers()
      grupo.remove()
      capas.current.clear()
      firmas.current.clear()
    }
  }, [map, grupo])

  // Clic en el fondo del mapa: deseleccionar
  useEffect(() => {
    const alClic = () => {
      if (!herramientaActiva(map)) ref.current.onSeleccionar(null)
    }
    map.on('click', alClic)
    return () => {
      map.off('click', alClic)
    }
  }, [map])

  // Sincronizar capas con el estado
  useEffect(() => {
    const ids = new Set(parcelas.map((p) => p.id))
    for (const [id, capa] of capas.current) {
      if (!ids.has(id)) {
        grupo.removeLayer(capa)
        capas.current.delete(id)
        firmas.current.delete(id)
      }
    }

    parcelas.forEach((p, i) => {
      const firma = JSON.stringify(p.geometry.coordinates)
      let capa = capas.current.get(p.id)

      if (capa && firmas.current.get(p.id) !== firma) {
        grupo.removeLayer(capa)
        capas.current.delete(p.id)
        capa = undefined
      }

      if (!capa) {
        const latlngs = L.GeoJSON.coordsToLatLngs(p.geometry.coordinates, 1) as L.LatLng[][]
        const nueva = L.polygon(latlngs, { bubblingMouseEvents: false })
        nueva.bindTooltip(etiqueta(p.nombre), {
          permanent: true,
          direction: 'center',
          className: 'parcela-etiqueta',
        })

        nueva.on('click', () => {
          if (!herramientaActiva(map)) ref.current.onSeleccionar(p.id)
        })

        nueva.on('pm:edit', () => {
          const geometry = (nueva.toGeoJSON() as Feature<Polygon>).geometry
          firmas.current.set(p.id, JSON.stringify(geometry.coordinates))
          ref.current.onGeometriaEditada(p.id, geometry)
        })

        nueva.on('pm:remove', () => {
          grupo.removeLayer(nueva)
          capas.current.delete(p.id)
          firmas.current.delete(p.id)
          const nombre = ref.current.parcelas.find((x) => x.id === p.id)?.nombre ?? 'esta parcela'
          if (window.confirm(`¿Eliminar "${nombre}"? Esta acción no se puede deshacer.`)) {
            ref.current.onEliminar(p.id)
          } else {
            setRevision((r) => r + 1) // fuerza a volver a dibujarla
          }
        })

        grupo.addLayer(nueva)
        capas.current.set(p.id, nueva)
        firmas.current.set(p.id, firma)
        capa = nueva
      }

      capa.setStyle(estilo(p, i, p.id === seleccionadaId))
      capa.getTooltip()?.setContent(etiqueta(p.nombre))
      if (p.id === seleccionadaId) capa.bringToFront()
    })
  }, [parcelas, seleccionadaId, revision, grupo, map])

  // Ajuste automático: al cargar y cada vez que se agrega o elimina una parcela
  const idsKey = parcelas.map((p) => p.id).join('|')
  useEffect(() => {
    if (cargando) return
    if (parcelas.length === 0) map.setView(CENTRO_RD, ZOOM_RD)
    else ajustar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, cargando, map, ajustar])

  // Comandos desde la interfaz ("Ver todas", "Ver en el mapa")
  useEffect(() => {
    if (!comando) return
    if (comando.tipo === 'todas') ajustar()
    else {
      const capa = capas.current.get(comando.id)
      if (capa) map.fitBounds(capa.getBounds(), { padding: MARGEN, maxZoom: 18 })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comando])

  return null
}