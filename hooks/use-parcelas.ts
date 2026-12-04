'use client'

// hooks/use-parcelas.ts
// Estado compartido de parcelas. Todos los componentes que usan este hook
// se mantienen sincronizados (mismo tab y otros tabs).
import { useCallback, useEffect, useState } from 'react'
import type { Polygon } from 'geojson'
import { PALETA_PARCELAS, type Parcela } from '@/lib/parcelas'
import { calcularSuperficie } from '@/lib/geo'
import { EVENTO_PARCELAS, parcelasRepo } from '@/lib/parcelas-storage'

const nuevoId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

export function useParcelas() {
  const [parcelas, setParcelas] = useState<Parcela[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const recargar = useCallback(async () => {
    try {
      setParcelas(await parcelasRepo.listar())
    } catch {
      setError('No se pudieron cargar las parcelas.')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    recargar()
    window.addEventListener(EVENTO_PARCELAS, recargar)
    window.addEventListener('storage', recargar)
    return () => {
      window.removeEventListener(EVENTO_PARCELAS, recargar)
      window.removeEventListener('storage', recargar)
    }
  }, [recargar])

  const crear = useCallback(async (nombre: string, geometry: Polygon) => {
    try {
      setError(null)
      const existentes = await parcelasRepo.listar()
      const parcela: Parcela = {
        id: nuevoId(),
        nombre: nombre.trim(),
        geometry,
        ...calcularSuperficie(geometry),
        creadaEn: new Date().toISOString(),
        color: PALETA_PARCELAS[existentes.length % PALETA_PARCELAS.length],
      }
      await parcelasRepo.guardar(parcela)
      return parcela
    } catch {
      setError('No se pudo guardar la parcela. Revisa el espacio de almacenamiento del navegador.')
      return null
    }
  }, [])

  const actualizar = useCallback(
    async (id: string, cambios: { nombre?: string; geometry?: Polygon }) => {
      try {
        setError(null)
        const actual = (await parcelasRepo.listar()).find((p) => p.id === id)
        if (!actual) return
        const siguiente: Parcela = { ...actual }
        if (cambios.nombre !== undefined) siguiente.nombre = cambios.nombre.trim()
        if (cambios.geometry) {
          siguiente.geometry = cambios.geometry
          Object.assign(siguiente, calcularSuperficie(cambios.geometry))
        }
        await parcelasRepo.guardar(siguiente)
      } catch {
        setError('No se pudieron guardar los cambios.')
      }
    },
    [],
  )

  const eliminar = useCallback(async (id: string) => {
    try {
      setError(null)
      await parcelasRepo.eliminar(id)
    } catch {
      setError('No se pudo eliminar la parcela.')
    }
  }, [])

  return { parcelas, cargando, error, crear, actualizar, eliminar }
}