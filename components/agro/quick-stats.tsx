// components/agro/quick-stats.tsx
import { CloudRain, Droplets, Radio, Thermometer } from 'lucide-react'
import { colorDeParcela, type Parcela } from '@/lib/parcelas'

type Props = {
  parcelas: Parcela[]
  humedadAmbiental: number
}

function Card({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <header className="flex items-center gap-2">
        {icon}
        <h2 className="text-sm font-semibold text-neutral-900">{title}</h2>
      </header>
      {children}
    </section>
  )
}

function Dot({ color }: { color: string }) {
  return <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
}

function Empty() {
  return <p className="text-sm text-neutral-500">Aún no hay parcelas registradas.</p>
}

export function QuickStats({ parcelas, humedadAmbiental }: Props) {
  const maxLitros = Math.max(...parcelas.map((p) => p.litrosAgua ?? 0), 1)
  const totalLitros = parcelas.reduce((acc, p) => acc + (p.litrosAgua ?? 0), 0)

  const sensores = parcelas.flatMap((p) => (p.sensores ?? []).map((s) => ({ ...s, parcela: p.nombre })))
  const activos = sensores.filter((s) => s.activo).length
  const caidos = sensores.length - activos
  const sistemaOk = caidos === 0 && sensores.length > 0

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* Temperatura del suelo por parcela */}
      <Card icon={<Thermometer className="size-5 text-red-500" />} title="Temperatura del suelo">
        {parcelas.length === 0 ? (
          <Empty />
        ) : (
          <ul className="flex flex-col gap-2">
            {parcelas.map((p, i) => (
              <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex min-w-0 items-center gap-2 text-neutral-600">
                  <Dot color={colorDeParcela(p, i)} />
                  <span className="truncate">{p.nombre}</span>
                </span>
                <span className="font-semibold text-neutral-900">
                  {p.temperaturaSuelo != null ? `${p.temperaturaSuelo.toFixed(1)} °C` : '—'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Humedad ambiental */}
      <Card icon={<CloudRain className="size-5 text-sky-500" />} title="Humedad ambiental">
        <p className="text-3xl font-bold text-neutral-900">{humedadAmbiental}%</p>
        <div
          className="h-2 overflow-hidden rounded-full bg-sky-100"
          role="progressbar"
          aria-valuenow={humedadAmbiental}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Humedad ambiental"
        >
          <div className="h-full rounded-full bg-sky-500" style={{ width: `${humedadAmbiental}%` }} />
        </div>
        <p className="text-xs text-neutral-600">Humedad relativa del aire en tus cultivos</p>
      </Card>

      {/* Agua usada por parcela */}
      <Card icon={<Droplets className="size-5 text-emerald-600" />} title="Agua usada">
        {parcelas.length === 0 ? (
          <Empty />
        ) : (
          <>
            <ul className="flex flex-col gap-2.5">
              {parcelas.map((p, i) => {
                const color = colorDeParcela(p, i)
                return (
                  <li key={p.id} className="flex flex-col gap-1 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2 text-neutral-600">
                        <Dot color={color} />
                        <span className="truncate">{p.nombre}</span>
                      </span>
                      <span className="font-semibold text-neutral-900">
                        {(p.litrosAgua ?? 0).toLocaleString('es-DO')} L
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${((p.litrosAgua ?? 0) / maxLitros) * 100}%`, backgroundColor: color }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="border-t border-neutral-100 pt-2 text-xs text-neutral-600">
              Total: <span className="font-semibold text-neutral-900">{totalLitros.toLocaleString('es-DO')} L</span>
            </p>
          </>
        )}
      </Card>

      {/* Estado del sistema */}
      <Card icon={<Radio className="size-5 text-green-700" />} title="Estado del sistema">
        <div className="flex items-center gap-2">
          <span
            className={`size-3 rounded-full ${sistemaOk ? 'bg-green-500' : 'bg-amber-500'}`}
            aria-hidden
          />
          <p className="text-lg font-bold text-neutral-900">
            {sensores.length === 0 ? 'Sin sensores' : sistemaOk ? 'Todo operando' : 'Requiere atención'}
          </p>
        </div>
        <p className="text-xs text-neutral-600">
          {activos} de {sensores.length} sensores conectados
        </p>
        {sensores.length > 0 && (
          <ul className="flex max-h-32 flex-col gap-1.5 overflow-y-auto">
            {sensores.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-neutral-600">
                  {s.parcela} · {s.tipo}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 font-medium ${
                    s.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {s.activo ? 'Operando' : 'Sin señal'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}