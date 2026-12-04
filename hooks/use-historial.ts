'use client'

import { useCallback, useEffect, useState } from 'react'
import { historialService } from '@/services/historial-service'
import type { Actividad, ActividadInput, Fuente } from '@/types/historial'

export function useHistorial() {
  const [fuente, setFuente] = useState<Fuente>('real')
  const [registros, setRegistros] = useState<Actividad[]>([])
  const [cargado, setCargado] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const recargar = useCallback((f: Fuente) => setRegistros(historialService.listar(f)), [])

  // Carga inicial y al cambiar entre datos reales / demo
  useEffect(() => {
    recargar(fuente)
    setCargado(true)
  }, [fuente, recargar])

  // Sincroniza si se edita desde otra pestaña
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key?.startsWith('agroriego:historial')) recargar(fuente)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [fuente, recargar])

  const ejecutar = useCallback(
    (fn: () => void): boolean => {
      try {
        setError(null)
        fn()
        recargar(fuente)
        return true
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Ocurrió un error inesperado.')
        return false
      }
    },
    [fuente, recargar],
  )

  const crear = (datos: ActividadInput) => ejecutar(() => void historialService.crear(fuente, datos))
  const actualizar = (id: string, datos: ActividadInput) =>
    ejecutar(() => void historialService.actualizar(fuente, id, datos))
  const eliminar = (id: string) => ejecutar(() => historialService.eliminar(fuente, id))

  const verDemo = () => {
    try {
      if (!historialService.existeDemo()) historialService.generarDemo()
      setError(null)
      setFuente('demo')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los datos de demostración.')
    }
  }

  const regenerarDemo = () =>
    ejecutar(() => {
      historialService.generarDemo()
    })

  const volverAReales = () => {
    setError(null)
    setFuente('real')
  }

  return {
    fuente,
    registros,
    cargado,
    error,
    limpiarError: () => setError(null),
    crear,
    actualizar,
    eliminar,
    verDemo,
    regenerarDemo,
    volverAReales,
  }
}