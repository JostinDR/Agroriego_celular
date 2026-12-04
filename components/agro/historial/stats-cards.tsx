import { CalendarClock, Droplets, Sprout, Waves, type LucideIcon } from 'lucide-react'
import type { Estadisticas } from './utils'
import { formatearFecha, formatearHora, formatearLitros } from './utils'
import { TIPOS } from './config'

interface Props {
  stats: Estadisticas
  periodoLabel: string
}

function Tarjeta({
  icon: Icon,
  titulo,
  valor,
  nota,
}: {
  icon: LucideIcon
  titulo: string
  valor: string
  nota: string
}) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-800">
        <Icon className="size-6" strokeWidth={2.2} />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-neutral-600">{titulo}</p>
        <p className="mt-0.5 truncate text-2xl font-bold text-green-800">{valor}</p>
        <p className="mt-0.5 text-xs text-neutral-500">{nota}</p>
      </div>
    </div>
  )
}

export function StatsCards({ stats, periodoLabel }: Props) {
  const u = stats.ultima
  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Tarjeta
        icon={Droplets}
        titulo="Riegos realizados"
        valor={String(stats.riegos)}
        nota={periodoLabel}
      />
      <Tarjeta
        icon={Sprout}
        titulo="Siembras registradas"
        valor={String(stats.siembras)}
        nota={periodoLabel}
      />
      <Tarjeta
        icon={Waves}
        titulo="Consumo de agua"
        valor={formatearLitros(stats.litros)}
        nota={periodoLabel}
      />
      <Tarjeta
        icon={CalendarClock}
        titulo="Última actividad"
        valor={u ? formatearFecha(u.fecha) : 'Sin registros'}
        nota={u ? `${formatearHora(u.hora)} • ${TIPOS[u.tipo].label}` : 'Aún no hay actividades'}
      />
    </div>
  )
}