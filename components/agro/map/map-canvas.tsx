'use client'

// Mapa Leaflet + OpenStreetMap. Solo se carga en el navegador (ver agroriego-map.tsx).
import 'leaflet/dist/leaflet.css'
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css'
import './agroriego-map.css'
import { useState } from 'react'
import { MapContainer, TileLayer } from 'react-leaflet'
import type { Polygon } from 'geojson'
import type { Parcela } from '@/lib/parcelas'
import { CENTRO_RD, ZOOM_RD } from '@/lib/geo'
import { ParcelasLayer, type ComandoVista } from './parcelas-layer'
import { HerramientasDibujo } from './herramientas-dibujo'

export type MapCanvasProps = {
  parcelas: Parcela[]
  cargando: boolean
  editable: boolean
  seleccionadaId: string | null
  comando: ComandoVista | null
  onSeleccionar: (id: string | null) => void
  onDibujada: (geometry: Polygon) => void
  onGeometriaEditada: (id: string, geometry: Polygon) => void
  onEliminar: (id: string) => void
}

export function MapCanvas({ editable, onDibujada, ...capa }: MapCanvasProps) {
  const [errores, setErrores] = useState(0)
  const [intento, setIntento] = useState(0)

  return (
    <div className="relative h-full w-full">
      <MapContainer center={CENTRO_RD} zoom={ZOOM_RD} minZoom={3} maxZoom={19} scrollWheelZoom className="h-full w-full">
        <TileLayer
          key={intento}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          eventHandlers={{
            tileerror: () => setErrores((n) => n + 1),
            tileload: () => setErrores(0),
          }}
        />
        <ParcelasLayer {...capa} />
        {editable && <HerramientasDibujo onDibujada={onDibujada} />}
      </MapContainer>

      {errores >= 3 && (
        <div
          role="alert"
          className="absolute inset-x-3 bottom-8 z-[1000] flex items-center justify-between gap-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 shadow"
        >
          <span>No se pudo cargar el mapa. Revisa tu conexión a internet.</span>
          <button
            type="button"
            onClick={() => {
              setErrores(0)
              setIntento((n) => n + 1)
            }}
            className="shrink-0 rounded-md bg-red-600 px-2.5 py-1 font-medium text-white hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      )}
    </div>
  )
}