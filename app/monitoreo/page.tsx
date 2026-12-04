import Image from 'next/image'
import { BarChart3, ChevronDown, Droplet, Sun, Thermometer } from 'lucide-react'
import { PageHeader } from '@/components/agro/page-header'
import { HumidityChart } from '@/components/agro/humidity-chart'
import { MonitoreoResumen } from '@/components/agro/monitoreo-resumen'

export default function MonitoreoPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        icon={<BarChart3 className="size-9" strokeWidth={2.6} />}
        title="Monitoreo"
        subtitle="Consulta el estado de tus cultivos"
        action={
          <div className="relative">
            <label htmlFor="rango" className="sr-only">
              Rango de tiempo
            </label>
            <select
              id="rango"
              defaultValue="7"
              className="appearance-none rounded-lg border border-neutral-200 bg-white py-2 pl-3 pr-9 text-sm text-neutral-800 shadow-sm"
            >
              <option value="7">Últimos 7 días</option>
              <option value="30">Últimos 30 días</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2" />
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <section className="rounded-xl bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold text-neutral-900">Humedad del suelo</h2>
          <HumidityChart />
        </section>

        <section className="flex overflow-hidden rounded-xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
          <div className="flex flex-1 flex-col gap-4 p-4">
            <h2 className="text-sm font-semibold text-neutral-900">Condiciones actuales</h2>
            <Condition icon={<Thermometer className="size-7 text-red-500" />} label="Temperatura" value="24 °C" />
            <Condition icon={<Droplet className="size-7 text-sky-500" />} label="Humedad" value="68%" />
            <Condition icon={<Sun className="size-7 fill-amber-400 text-amber-500" />} label="Clima" value="Soleado" />
          </div>
          <Image
            src="/images/brote.png"
            alt="Brote creciendo en la tierra"
            width={300}
            height={400}
            className="w-36 rounded-xl object-cover p-1"
          />
        </section>
      </div>

      {/* Información rápida + mapa de parcelas */}
      <MonitoreoResumen />
    </div>
  )
}

function Condition({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      {icon}
      <div>
        <p className="text-xs text-neutral-600">{label}</p>
        <p className="font-semibold text-neutral-900">{value}</p>
      </div>
    </div>
  )
}