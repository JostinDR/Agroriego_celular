'use client'

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Periodo } from '@/types/historial'
import { PERIODOS } from './config'

interface Props {
  datos: { tipo: string; nombre: string; cantidad: number }[]
  periodo: Periodo
  onPeriodo: (p: Periodo) => void
}

const COLORES = ['#166534', '#22c55e', '#4d7c0f', '#15803d']

export function ActivityChart({ datos, periodo, onPeriodo }: Props) {
  const total = datos.reduce((s, d) => s + d.cantidad, 0)

  return (
    <section
      aria-labelledby="titulo-grafica"
      className="mb-6 rounded-2xl bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="titulo-grafica" className="text-base font-semibold text-neutral-900">
            Frecuencia de actividades
          </h2>
          <p className="text-sm text-neutral-500">{total} actividades en el período</p>
        </div>
        <div role="group" aria-label="Período de la gráfica" className="inline-flex rounded-lg bg-neutral-100 p-1">
          {PERIODOS.map((p) => (
            <button
              key={p.valor}
              type="button"
              aria-pressed={periodo === p.valor}
              onClick={() => onPeriodo(p.valor)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-green-700 ${
                periodo === p.valor ? 'bg-green-800 text-white shadow-sm' : 'text-neutral-700 hover:bg-white'
              }`}
            >
              {p.valor} días
            </button>
          ))}
        </div>
      </div>

      {total === 0 ? (
        <p className="flex h-48 items-center justify-center text-sm text-neutral-500">
          No hay actividades en este período.
        </p>
      ) : (
        <div className="h-64 w-full" role="img" aria-label="Gráfica de barras con la cantidad de cada actividad">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datos} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
              <XAxis dataKey="nombre" tick={{ fontSize: 12, fill: '#404040' }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#404040' }} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: '#f0fdf4' }}
                formatter={(v) => [String(v), 'Cantidad']}
                contentStyle={{ borderRadius: 8, border: '1px solid #e5e5e5' }}
              />
              <Bar dataKey="cantidad" radius={[6, 6, 0, 0]} maxBarSize={64}>
                {datos.map((d, i) => (
                  <Cell key={d.tipo} fill={COLORES[i % COLORES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}