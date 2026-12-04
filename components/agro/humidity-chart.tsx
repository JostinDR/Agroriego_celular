const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const values = [72, 67, 69, 64, 66, 70, 66, 68]

const W = 560
const H = 220
const PAD = { left: 48, right: 24, top: 20, bottom: 32 }

export function HumidityChart() {
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (i / (values.length - 1)) * innerW
  const y = (v: number) => PAD.top + (1 - v / 100) * innerH
  const points = values.map((v, i) => [x(i), y(v)] as const)
  const line = points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px},${py}`).join(' ')
  const area = `${line} L${x(values.length - 1)},${y(0)} L${x(0)},${y(0)} Z`
  const last = points[points.length - 1]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mt-2 h-auto w-full"
      role="img"
      aria-label="Gráfico de humedad del suelo de los últimos 7 días, actualmente 68%"
    >
      <defs>
        <linearGradient id="hum-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4cb865" stopOpacity="0.35" />
          <stop offset="1" stopColor="#4cb865" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 25, 50, 75, 100].map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#e5e7eb" />
          <text x={PAD.left - 10} y={y(t) + 4} textAnchor="end" fontSize="12" fill="#404040">
            {t}%
          </text>
        </g>
      ))}
      <path d={area} fill="url(#hum-fill)" />
      <path d={line} fill="none" stroke="#2a9a48" strokeWidth="2.5" />
      {points.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r="4" fill="#2a9a48" stroke="white" strokeWidth="1.5" />
      ))}
      <g transform={`translate(${last[0] - 30}, ${last[1] - 40})`}>
        <rect width="42" height="24" rx="5" fill="#176534" />
        <text x="21" y="16.5" textAnchor="middle" fontSize="13" fontWeight="600" fill="white">
          68%
        </text>
      </g>
      {days.map((d, i) => (
        <text
          key={d}
          x={PAD.left + (i / (days.length - 1)) * innerW}
          y={H - 8}
          textAnchor="middle"
          fontSize="12"
          fill="#404040"
        >
          {d}
        </text>
      ))}
    </svg>
  )
}
