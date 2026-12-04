'use client'

// Tarjetas rápidas + mapa para la página de Monitoreo.
// Es un componente de cliente porque las parcelas se leen en el navegador.
import { useParcelas } from '@/hooks/use-parcelas'
import { HUMEDAD_AMBIENTAL } from '@/lib/parcelas'
import { QuickStats } from '@/components/agro/quick-stats'
import { AgroRiegoMap } from '@/components/agro/map/agroriego-map'

export function MonitoreoResumen() {
  const { parcelas } = useParcelas()

  return (
    <div className="mt-4 flex flex-col gap-4 pb-24">
      <QuickStats parcelas={parcelas} humedadAmbiental={HUMEDAD_AMBIENTAL} />
      <AgroRiegoMap modo="ver" altura="h-80 md:h-[28rem]" />
    </div>
  )
}