'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CalendarClock,
  CheckCircle2,
  Clock,
  Droplet,
  Droplets,
  Pencil,
  Play,
  Square,
  Thermometer,
  Timer,
  Trash2,
} from 'lucide-react'

// Guárdalo como: components/agro/irrigation-control.tsx
// Lee las parcelas de la página de Parcelas (localStorage 'agroriego:parcelas').

/* ------------------------------------------------------------------ */
/* Tipos y constantes                                                  */
/* ------------------------------------------------------------------ */

type Parcela = { name: string; area: number }
type EstadoRiego = 'En curso' | 'Completado' | 'Detenido' | 'Fallido'

type Entry = {
  id: string
  parcela: string
  start: number // timestamp (ms)
  durationSec: number
  liters: number
  estado: EstadoRiego
}
type Running = { start: number; end?: number; entryId: string }
type Schedule = {
  id: string
  parcelas: string[]
  time: string // "HH:MM" 24 h
  durationMin: number
  days: number[] // 0 = domingo ... 6 = sábado
  enabled: boolean
  lastRunDay?: string
}
type RiegoState = {
  seeded: boolean
  history: Entry[]
  running: Record<string, Running>
  schedules: Schedule[]
  humidity: Record<string, number>
  fallas: Record<string, boolean>
}

const STORAGE_KEY = 'agroriego:riego'
const PARCELAS_KEY = 'agroriego:parcelas'
const LPM_PER_HA = 40 // litros por minuto por hectárea (estimado)
const HUM_LOW = 40 // por debajo: humedad demasiado baja
const HUM_HIGH = 80 // por encima: humedad demasiado alta
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]
const DAY_LETTER = ['D', 'L', 'M', 'X', 'J', 'V', 'S']
const DAY_NAME = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const DURATIONS = [10, 15, 20, 30, 45, 60, 90]

const emptyState: RiegoState = {
  seeded: false,
  history: [],
  running: {},
  schedules: [],
  humidity: {},
  fallas: {},
}

const card = 'rounded-xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)]'
const inputClass =
  'w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-agro-500 focus:ring-2 focus:ring-agro-100'

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

const pad = (n: number) => String(n).padStart(2, '0')
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const defaultHumidity = (name: string) => 30 + (hash(name) % 56) // entre 30 y 85

function dayKey(ms: number) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function fmt12(time: string) {
  const [h, m] = time.split(':').map(Number)
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`
}

function fmtFechaHora(ms: number) {
  const d = new Date(ms)
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}, ${fmt12(
    `${d.getHours()}:${d.getMinutes()}`,
  )}`
}

function fmtDur(sec: number) {
  if (sec < 60) return `${Math.round(sec)} s`
  const min = Math.round(sec / 60)
  if (min < 60) return `${min} min`
  return `${Math.floor(min / 60)} h ${min % 60} min`
}

const fmtLiters = (l: number) => `${Math.round(l).toLocaleString('es')} L`

function readParcelas(): Parcela[] {
  try {
    const saved = localStorage.getItem(PARCELAS_KEY)
    if (saved) {
      return (JSON.parse(saved) as Parcela[]).map((p) => ({ name: p.name, area: p.area }))
    }
  } catch {}
  return [
    { name: 'Parcela Norte', area: 2.5 },
    { name: 'Parcela Sur', area: 1.8 },
    { name: 'Parcela Este', area: 1.2 },
  ]
}

type HumKind = 'baja' | 'ok' | 'alta'
const humKind = (h: number): HumKind => (h < HUM_LOW ? 'baja' : h > HUM_HIGH ? 'alta' : 'ok')

const humStyle: Record<HumKind, { label: string; text: string; bar: string; badge: string }> = {
  baja: { label: 'Muy baja', text: 'text-red-600', bar: 'bg-red-500', badge: 'bg-red-100 text-red-700' },
  ok: { label: 'Adecuada', text: 'text-agro-600', bar: 'bg-agro-500', badge: 'bg-agro-100 text-agro-700' },
  alta: { label: 'Muy alta', text: 'text-sky-600', bar: 'bg-sky-500', badge: 'bg-sky-100 text-sky-700' },
}

const estadoStyle: Record<EstadoRiego, string> = {
  'En curso': 'bg-sky-100 text-sky-700',
  Completado: 'bg-agro-100 text-agro-700',
  Detenido: 'bg-neutral-200 text-neutral-700',
  Fallido: 'bg-red-100 text-red-700',
}

/* ------------------------------------------------------------------ */
/* Lógica del estado (funciones puras)                                 */
/* ------------------------------------------------------------------ */

function startRiego(s: RiegoState, name: string, now: number, end?: number): RiegoState {
  const id = crypto.randomUUID()
  const entry: Entry = { id, parcela: name, start: now, durationSec: 0, liters: 0, estado: 'En curso' }
  return {
    ...s,
    history: [entry, ...s.history],
    running: { ...s.running, [name]: { start: now, end, entryId: id } },
  }
}

function finishRiego(
  s: RiegoState,
  name: string,
  endMs: number,
  estado: EstadoRiego,
  parcelas: Parcela[],
): RiegoState {
  const run = s.running[name]
  if (!run) return s
  const sec = Math.max(1, Math.round((endMs - run.start) / 1000))
  const area = parcelas.find((p) => p.name === name)?.area ?? 1
  const liters = Math.round((sec / 60) * LPM_PER_HA * area)
  const running = { ...s.running }
  delete running[name]
  return {
    ...s,
    running,
    history: s.history.map((e) => (e.id === run.entryId ? { ...e, durationSec: sec, liters, estado } : e)),
  }
}

// Se ejecuta cada pocos segundos: termina riegos, sube la humedad y lanza programaciones
function tick(prev: RiegoState, parcelas: Parcela[], now: number): RiegoState {
  let s = prev

  const watering = Object.keys(prev.running)
  if (watering.length) {
    const humidity = { ...s.humidity }
    watering.forEach((n) => {
      humidity[n] = Math.min(100, (humidity[n] ?? defaultHumidity(n)) + 5 / 30)
    })
    s = { ...s, humidity }
  }

  for (const [name, run] of Object.entries(s.running)) {
    if (run.end && run.end <= now) s = finishRiego(s, name, run.end, 'Completado', parcelas)
  }

  const d = new Date(now)
  const today = dayKey(now)
  const mins = d.getHours() * 60 + d.getMinutes()
  let schedules = s.schedules
  s.schedules.forEach((sc) => {
    if (!sc.enabled || sc.lastRunDay === today || !sc.days.includes(d.getDay())) return
    const [h, m] = sc.time.split(':').map(Number)
    const diff = mins - (h * 60 + m)
    if (diff < 0 || diff > 5) return
    sc.parcelas.forEach((name) => {
      if (!parcelas.some((p) => p.name === name) || s.running[name] || s.fallas[name]) return
      s = startRiego(s, name, now, now + sc.durationMin * 60000)
    })
    schedules = schedules.map((x) => (x.id === sc.id ? { ...x, lastRunDay: today } : x))
  })
  if (schedules !== s.schedules) s = { ...s, schedules }

  return s
}

// Datos de ejemplo para que los resúmenes no empiecen vacíos
function seedState(parcelas: Parcela[], now: number): RiegoState {
  const history: Entry[] = []
  parcelas.forEach((p) => {
    for (let off = 1; off <= 6; off++) {
      const h = hash(p.name) + off * 7
      if (h % 3 === 0) continue
      const d = new Date(now)
      d.setDate(d.getDate() - off)
      d.setHours(18, 0, 0, 0)
      const failed = h % 11 === 0
      const min = failed ? 4 : [15, 20, 25, 30][h % 4]
      history.push({
        id: crypto.randomUUID(),
        parcela: p.name,
        start: d.getTime(),
        durationSec: min * 60,
        liters: Math.round(min * LPM_PER_HA * p.area),
        estado: failed ? 'Fallido' : 'Completado',
      })
    }
  })
  return {
    ...emptyState,
    seeded: true,
    history,
    schedules: [
      {
        id: crypto.randomUUID(),
        parcelas: parcelas.map((p) => p.name),
        time: '18:00',
        durationMin: 20,
        days: [1, 3, 5],
        enabled: true,
      },
    ],
  }
}

function nextRunLabel(schedules: Schedule[], names: string[], now: number): string {
  let best: number | null = null
  schedules.forEach((sc) => {
    if (!sc.enabled || !sc.parcelas.some((p) => names.includes(p))) return
    const [h, m] = sc.time.split(':').map(Number)
    for (let off = 0; off <= 7; off++) {
      const d = new Date(now)
      d.setDate(d.getDate() + off)
      if (!sc.days.includes(d.getDay())) continue
      d.setHours(h, m, 0, 0)
      if (d.getTime() > now) {
        if (best === null || d.getTime() < best) best = d.getTime()
        break
      }
    }
  })
  if (best === null) return 'Sin programar'
  const t = new Date(best)
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((startOf(t) - startOf(new Date(now))) / 86400000)
  const dayLabel =
    diff === 0 ? 'Hoy' : diff === 1 ? 'Mañana' : DAY_NAME[t.getDay()].slice(0, 3).replace(/^./, (c) => c.toUpperCase())
  return `${dayLabel} - ${fmt12(`${t.getHours()}:${t.getMinutes()}`)}`
}

function usePersistentState<T extends object>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key)
      if (saved) setValue({ ...initial, ...JSON.parse(saved) })
    } catch {}
    setLoaded(true)
  }, [key, initial])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }, [key, value, loaded])

  return [value, setValue, loaded] as const
}

/* ------------------------------------------------------------------ */
/* Componente principal                                                */
/* ------------------------------------------------------------------ */

export function IrrigationControl() {
  const [state, setState, loaded] = usePersistentState<RiegoState>(STORAGE_KEY, emptyState)
  const [parcelas, setParcelas] = useState<Parcela[]>([])
  const [ready, setReady] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [sel, setSel] = useState<string[] | null>(null) // null = todas las parcelas
  const [notice, setNotice] = useState('')
  const [visible, setVisible] = useState(8)

  // formulario de programación
  const [fParcelas, setFParcelas] = useState<string[]>([])
  const [fTime, setFTime] = useState('18:00')
  const [fDur, setFDur] = useState(20)
  const [fDays, setFDays] = useState<number[]>([1, 3, 5])
  const [fEnabled, setFEnabled] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [fError, setFError] = useState('')

  const parcelasRef = useRef<Parcela[]>([])
  parcelasRef.current = parcelas

  // Carga parcelas y crea datos de ejemplo la primera vez
  useEffect(() => {
    if (!loaded) return
    const ps = readParcelas()
    setParcelas(ps)
    setFParcelas(ps.map((p) => p.name))
    setState((prev) => (prev.seeded ? prev : seedState(ps, Date.now())))
    setReady(true)
  }, [loaded, setState])

  // Reloj: termina riegos, sube humedad y ejecuta programaciones (mientras la página esté abierta)
  useEffect(() => {
    if (!ready) return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      setState((prev) => tick(prev, parcelasRef.current, t))
    }, 5000)
    return () => clearInterval(id)
  }, [ready, setState])

  if (!ready) return null

  if (parcelas.length === 0) {
    return (
      <div className={`${card} p-10 text-center text-sm text-neutral-600`}>
        Aún no tienes parcelas. Crea una en la sección Parcelas para controlar su riego.
      </div>
    )
  }

  /* ---------- derivados ---------- */
  const names = parcelas.map((p) => p.name)
  const selectedNames =
    sel && sel.some((n) => names.includes(n)) ? names.filter((n) => sel.includes(n)) : names
  const areaOf = (n: string) => parcelas.find((p) => p.name === n)?.area ?? 1
  const humOf = (n: string) => state.humidity[n] ?? defaultHumidity(n)

  const entries = state.history.filter((e) => selectedNames.includes(e.parcela))
  const live = (e: Entry) => {
    const run = state.running[e.parcela]
    const sec = e.estado === 'En curso' && run?.entryId === e.id ? Math.max(0, (now - e.start) / 1000) : e.durationSec
    const liters = e.estado === 'En curso' && run?.entryId === e.id ? (sec / 60) * LPM_PER_HA * areaOf(e.parcela) : e.liters
    return { sec, liters }
  }

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (6 - i))
    return { key: dayKey(d.getTime()), letter: DAY_LETTER[d.getDay()] }
  })
  const perDay = days.map((day) => {
    const es = entries.filter((e) => dayKey(e.start) === day.key)
    return {
      letter: day.letter,
      liters: es.reduce((a, e) => a + live(e).liters, 0),
      sec: es.reduce((a, e) => a + live(e).sec, 0),
      count: es.filter((e) => e.estado !== 'Fallido').length,
    }
  })
  const today = perDay[perDay.length - 1]

  const wateringNow = selectedNames.filter((n) => state.running[n])
  const avgHum = Math.round(selectedNames.reduce((a, n) => a + humOf(n), 0) / selectedNames.length)
  const nextRun = nextRunLabel(state.schedules, selectedNames, now)
  const elapsedMin = wateringNow.length
    ? Math.max(...wateringNow.map((n) => Math.floor((now - state.running[n].start) / 60000)))
    : 0

  /* ---------- acciones ---------- */
  function toggleSel(name: string) {
    const current = sel ?? []
    const next = current.includes(name) ? current.filter((n) => n !== name) : [...current, name]
    setSel(next.length === 0 || next.length === names.length ? null : next)
  }

  function activar() {
    const t = Date.now()
    const blocked = selectedNames.filter((n) => state.fallas[n])
    const toStart = selectedNames.filter((n) => !state.running[n] && !state.fallas[n])
    setState((prev) => toStart.reduce((s, n) => (s.running[n] ? s : startRiego(s, n, t)), prev))
    setNotice(
      blocked.length
        ? `No se activó ${blocked.join(', ')}: tiene una falla en el sistema de riego.`
        : '',
    )
  }

  function detener() {
    const t = Date.now()
    setNotice('')
    setState((prev) =>
      selectedNames.reduce((s, n) => {
        const run = s.running[n]
        return run ? finishRiego(s, n, t, run.end ? 'Detenido' : 'Completado', parcelasRef.current) : s
      }, prev),
    )
  }

  const setHumedad = (name: string, v: number) =>
    setState((prev) => ({ ...prev, humidity: { ...prev.humidity, [name]: v } }))

  function toggleFalla(name: string) {
    setState((prev) => {
      const on = !prev.fallas[name]
      let s: RiegoState = { ...prev, fallas: { ...prev.fallas, [name]: on } }
      if (on && s.running[name]) s = finishRiego(s, name, Date.now(), 'Fallido', parcelasRef.current)
      return s
    })
  }

  function resetForm() {
    setEditingId(null)
    setFParcelas(names)
    setFTime('18:00')
    setFDur(20)
    setFDays([1, 3, 5])
    setFEnabled(true)
    setFError('')
  }

  function saveSchedule() {
    if (fParcelas.length === 0) return setFError('Selecciona al menos una parcela.')
    if (!fTime) return setFError('Elige la hora de inicio.')
    if (fDays.length === 0) return setFError('Elige al menos un día de riego.')
    const data = { parcelas: fParcelas, time: fTime, durationMin: fDur, days: fDays, enabled: fEnabled }
    setState((prev) => ({
      ...prev,
      schedules: editingId
        ? prev.schedules.map((x) => (x.id === editingId ? { ...x, ...data, lastRunDay: undefined } : x))
        : [...prev.schedules, { id: crypto.randomUUID(), ...data }],
    }))
    resetForm()
  }

  function editSchedule(sc: Schedule) {
    setEditingId(sc.id)
    setFParcelas(sc.parcelas)
    setFTime(sc.time)
    setFDur(sc.durationMin)
    setFDays(sc.days)
    setFEnabled(sc.enabled)
    setFError('')
  }

  const toggleIn = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

  /* ---------- alertas ---------- */
  type AlertItem = { key: string; kind: 'falla' | HumKind; text: string }
  const alerts: AlertItem[] = []
  selectedNames.forEach((n) => {
    const h = Math.round(humOf(n))
    if (state.fallas[n]) {
      alerts.push({ key: `${n}-falla`, kind: 'falla', text: `${n}: hay un problema con el sistema de riego. Revisa válvulas y tuberías.` })
    }
    const k = humKind(h)
    const text =
      k === 'baja'
        ? `${n}: la humedad está demasiado baja (${h}%). Conviene regar.`
        : k === 'alta'
          ? `${n}: la humedad está demasiado alta (${h}%). Evita regar por ahora.`
          : `${n}: la humedad está dentro del rango adecuado (${h}%).`
    alerts.push({ key: `${n}-hum`, kind: k, text })
  })
  const order = { falla: 0, baja: 1, alta: 2, ok: 3 }
  alerts.sort((a, b) => order[a.kind] - order[b.kind])
  const alertStyle = {
    falla: { wrap: 'bg-red-50 text-red-800', Icon: AlertTriangle },
    baja: { wrap: 'bg-amber-50 text-amber-800', Icon: ArrowDown },
    alta: { wrap: 'bg-sky-50 text-sky-800', Icon: ArrowUp },
    ok: { wrap: 'bg-agro-50 text-agro-700', Icon: CheckCircle2 },
  }

  const sortedEntries = [...entries].sort((a, b) => b.start - a.start)

  /* ---------- render ---------- */
  return (
    <div className="space-y-6">
      {/* Selector de parcelas */}
      <div role="group" aria-label="Filtrar por parcela" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-neutral-700">Parcelas</span>
        <Chip active={sel === null} onClick={() => setSel(null)}>
          Todas
        </Chip>
        {names.map((n) => (
          <Chip key={n} active={sel !== null && selectedNames.includes(n)} onClick={() => toggleSel(n)}>
            {n}
          </Chip>
        ))}
      </div>

      {/* Resumen por día */}
      <section aria-label="Resumen de riego" className="grid gap-3 md:grid-cols-3">
        <SparkCard
          icon={<Droplets className="size-5" strokeWidth={2.4} />}
          tone="bg-sky-100 text-sky-700"
          label="Agua utilizada hoy"
          today={fmtLiters(today.liters)}
          bars={perDay.map((d) => ({ letter: d.letter, value: d.liters, title: fmtLiters(d.liters) }))}
        />
        <SparkCard
          icon={<Timer className="size-5" strokeWidth={2.4} />}
          tone="bg-violet-100 text-violet-700"
          label="Tiempo de riego hoy"
          today={today.sec ? fmtDur(today.sec) : '0 min'}
          bars={perDay.map((d) => ({ letter: d.letter, value: d.sec, title: fmtDur(d.sec) }))}
        />
        <SparkCard
          icon={<CheckCircle2 className="size-5" strokeWidth={2.4} />}
          tone="bg-agro-100 text-agro-700"
          label="Riegos realizados hoy"
          today={String(today.count)}
          bars={perDay.map((d) => ({ letter: d.letter, value: d.count, title: `${d.count} riegos` }))}
        />
      </section>

      {/* Estado y controles */}
      <section className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <div className="space-y-4">
          <div className={`${card} flex items-center gap-6 p-6`}>
            <Droplet className="size-14 shrink-0 fill-sky-500 text-sky-500" />
            <div>
              <p className="text-sm font-medium text-neutral-900">Estado actual</p>
              <p className="text-2xl font-bold text-agro-700">
                {wateringNow.length ? 'Riego Activo' : 'Riego Apagado'}
              </p>
              <p className="mt-1 text-xs text-neutral-700">
                {wateringNow.length
                  ? `Regando ${wateringNow.join(', ')} · ${elapsedMin} min`
                  : 'Puedes activar el riego cuando lo necesites.'}
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <MiniCard icon={<Thermometer className="size-5 text-red-500" />} label="Temperatura" value="24 °C" />
            <MiniCard icon={<Droplet className="size-5 text-sky-500" />} label="Humedad del suelo" value={`${avgHum}%`} />
            <MiniCard icon={<Clock className="size-5 text-sky-600" />} label="Próximo riego" value={nextRun} />
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={activar}
            disabled={selectedNames.every((n) => state.running[n])}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-agro-600 px-4 py-3 text-sm font-semibold text-white shadow hover:bg-agro-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="size-4 fill-white" />
            Activar Riego
          </button>
          <button
            type="button"
            onClick={detener}
            disabled={wateringNow.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-agro-500 bg-white px-4 py-3 text-sm font-semibold text-neutral-700 hover:bg-agro-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Square className="size-4 fill-neutral-700" />
            Detener
          </button>
          <p className="text-xs text-neutral-600" aria-live="polite">
            {notice || `Se aplica a: ${selectedNames.length === names.length ? 'todas las parcelas' : selectedNames.join(', ')}.`}
          </p>
        </div>
      </section>

      {/* Programación */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className={`${card} p-5`}>
          <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900">
            <CalendarClock className="size-4" />
            {editingId ? 'Editar programación' : 'Programar riego'}
          </h2>

          <div className="mt-4 space-y-4">
            <div>
              <p className="mb-1.5 text-sm font-medium text-neutral-700">Parcelas</p>
              <div className="flex flex-wrap gap-2">
                {names.map((n) => (
                  <Chip key={n} active={fParcelas.includes(n)} onClick={() => setFParcelas(toggleIn(fParcelas, n))}>
                    {n}
                  </Chip>
                ))}
              </div>
            </div>

            <label className="block text-sm font-medium text-neutral-700">
              Hora de inicio
              <div className="relative mt-1">
                <Clock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
                <input
                  type="time"
                  value={fTime}
                  onChange={(e) => setFTime(e.target.value)}
                  className={`${inputClass} pl-9`}
                />
              </div>
            </label>

            <label className="block text-sm font-medium text-neutral-700">
              Duración
              <select
                value={fDur}
                onChange={(e) => setFDur(Number(e.target.value))}
                className={`${inputClass} mt-1`}
              >
                {DURATIONS.map((m) => (
                  <option key={m} value={m}>
                    {m} minutos
                  </option>
                ))}
              </select>
            </label>

            <div>
              <p className="mb-1.5 text-sm font-medium text-neutral-700">Días de riego</p>
              <div className="flex justify-between">
                {DAY_ORDER.map((d) => {
                  const on = fDays.includes(d)
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={on}
                      aria-label={DAY_NAME[d]}
                      onClick={() => setFDays(toggleIn(fDays, d))}
                      className={`flex size-9 items-center justify-center rounded-full text-xs font-bold ${
                        on ? 'bg-agro-600 text-white' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                      }`}
                    >
                      {DAY_LETTER[d]}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2.5">
              <div>
                <p className="text-sm font-medium text-neutral-900">Activar programación</p>
                <p className="text-xs text-neutral-600">Se ejecuta mientras esta página esté abierta.</p>
              </div>
              <Switch checked={fEnabled} onChange={setFEnabled} label="Activar programación" />
            </div>

            {fError && <p className="text-sm text-red-600">{fError}</p>}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={saveSchedule}
                className="flex-1 rounded-lg bg-agro-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-agro-700"
              >
                {editingId ? 'Guardar cambios' : 'Guardar programación'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg bg-neutral-100 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-200"
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </div>

        <div className={`${card} p-5`}>
          <h2 className="text-base font-semibold text-neutral-900">Programaciones guardadas</h2>
          {state.schedules.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-600">Aún no tienes programaciones. Crea la primera desde el formulario.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {state.schedules.map((sc) => (
                <li key={sc.id} className="rounded-lg border border-neutral-200 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-900">
                        {sc.parcelas.length === names.length ? 'Todas las parcelas' : sc.parcelas.join(', ')}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {fmt12(sc.time)} · {sc.durationMin} min
                      </p>
                    </div>
                    <Switch
                      checked={sc.enabled}
                      label={`Programación de las ${fmt12(sc.time)}`}
                      onChange={(v) =>
                        setState((prev) => ({
                          ...prev,
                          schedules: prev.schedules.map((x) =>
                            x.id === sc.id ? { ...x, enabled: v, lastRunDay: undefined } : x,
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex gap-1">
                      {DAY_ORDER.map((d) => (
                        <span
                          key={d}
                          className={`flex size-6 items-center justify-center rounded-full text-[10px] font-bold ${
                            sc.days.includes(d) ? 'bg-agro-600 text-white' : 'bg-neutral-100 text-neutral-500'
                          }`}
                        >
                          {DAY_LETTER[d]}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        aria-label="Editar programación"
                        onClick={() => editSchedule(sc)}
                        className="text-blue-700 hover:text-blue-800"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Eliminar programación"
                        onClick={() =>
                          setState((prev) => ({ ...prev, schedules: prev.schedules.filter((x) => x.id !== sc.id) }))
                        }
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Humedad por parcela */}
      <section aria-label="Humedad por parcela" className="space-y-3">
        <h2 className="text-base font-semibold text-neutral-900">Humedad del suelo por parcela</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {selectedNames.map((n) => {
            const h = Math.round(humOf(n))
            const k = humKind(h)
            const st = humStyle[k]
            return (
              <div key={n} className={`${card} p-5`}>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-neutral-900">Estado de humedad: {n}</h3>
                  <div className="flex shrink-0 gap-1.5">
                    {state.fallas[n] && (
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                        Falla de riego
                      </span>
                    )}
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.badge}`}>{st.label}</span>
                  </div>
                </div>
                <p className={`mt-2 text-3xl font-bold ${st.text}`}>{h}%</p>
                <div
                  className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-neutral-200"
                  role="progressbar"
                  aria-valuenow={h}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Humedad de ${n}`}
                >
                  <div className={`h-full rounded-full transition-all ${st.bar}`} style={{ width: `${h}%` }} />
                  <span className="absolute inset-y-0 w-px bg-white/90" style={{ left: `${HUM_LOW}%` }} />
                  <span className="absolute inset-y-0 w-px bg-white/90" style={{ left: `${HUM_HIGH}%` }} />
                </div>
                <p className="mt-2 text-xs text-neutral-600">
                  Rango adecuado: {HUM_LOW}% a {HUM_HIGH}%. Los límites deben ajustarse según el cultivo y el suelo.
                </p>

                <div className="mt-3 flex items-center gap-3 border-t border-neutral-100 pt-3">
                  <label className="flex flex-1 items-center gap-2 text-xs text-neutral-600">
                    Lectura simulada
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={h}
                      onChange={(e) => setHumedad(n, Number(e.target.value))}
                      className="flex-1 accent-agro-600"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleFalla(n)}
                    className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium ${
                      state.fallas[n] ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {state.fallas[n] ? 'Resolver falla' : 'Simular falla'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Alertas */}
        <div className={`${card} p-5`}>
          <h3 className="text-sm font-semibold text-neutral-900">Alertas</h3>
          <ul className="mt-3 space-y-2" aria-live="polite">
            {alerts.map((a) => {
              const { wrap, Icon } = alertStyle[a.kind]
              return (
                <li key={a.key} className={`flex items-start gap-2.5 rounded-lg px-3 py-2 text-sm ${wrap}`}>
                  <Icon className="mt-0.5 size-4 shrink-0" strokeWidth={2.6} />
                  {a.text}
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* Historial */}
      <section aria-label="Historial de riego" className="space-y-3">
        <h2 className="text-base font-semibold text-neutral-900">Historial de riego</h2>
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-neutral-50 text-neutral-900">
              <tr>
                {['Fecha', 'Parcela', 'Duración', 'Estado'].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {sortedEntries.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-neutral-600">
                    Aún no hay riegos registrados.
                  </td>
                </tr>
              )}
              {sortedEntries.slice(0, visible).map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3">{fmtFechaHora(e.start)}</td>
                  <td className="px-4 py-3">{e.parcela}</td>
                  <td className="px-4 py-3">{fmtDur(live(e).sec)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${estadoStyle[e.estado]}`}>
                      {e.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sortedEntries.length > visible && (
          <button
            type="button"
            onClick={() => setVisible((v) => v + 8)}
            className="rounded-md border border-agro-500 px-3 py-1.5 text-xs font-semibold text-agro-700 hover:bg-agro-50"
          >
            Ver más
          </button>
        )}
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Piezas pequeñas                                                     */
/* ------------------------------------------------------------------ */

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${
        active ? 'bg-agro-600 text-white' : 'bg-white text-neutral-700 hover:bg-agro-50'
      }`}
    >
      {children}
    </button>
  )
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-agro-600' : 'bg-neutral-300'}`}
    >
      <span
        className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  )
}

function MiniCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className={`${card} flex items-center gap-3 p-5`}>
      {icon}
      <div className="min-w-0">
        <p className="truncate text-xs text-neutral-700">{label}</p>
        <p className="truncate text-base font-bold text-neutral-900">{value}</p>
      </div>
    </div>
  )
}

function SparkCard({
  icon,
  tone,
  label,
  today,
  bars,
}: {
  icon: ReactNode
  tone: string
  label: string
  today: string
  bars: { letter: string; value: number; title: string }[]
}) {
  const max = Math.max(...bars.map((b) => b.value), 1)
  return (
    <div className={`${card} p-3.5`}>
      <div className="flex items-center gap-3">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${tone}`}>{icon}</span>
        <div className="min-w-0">
          <p className="truncate text-xs text-neutral-600">{label}</p>
          <p className="text-xl font-bold leading-tight text-neutral-900">{today}</p>
        </div>
      </div>
      <div className="mt-3 flex h-14 gap-1.5" role="img" aria-label={`${label}: últimos 7 días`}>
        {bars.map((b, i) => (
          <div key={i} className="flex flex-1 flex-col" title={b.title}>
            <div className="flex flex-1 items-end">
              <div
                className={`w-full rounded-sm ${i === bars.length - 1 ? 'bg-agro-500' : 'bg-agro-100'}`}
                style={{ height: `${Math.max(8, (b.value / max) * 100)}%` }}
              />
            </div>
            <span className="mt-1 text-center text-[10px] text-neutral-500">{b.letter}</span>
          </div>
        ))}
      </div>
    </div>
  )
}