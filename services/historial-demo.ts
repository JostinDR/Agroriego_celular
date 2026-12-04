import type { Actividad, TipoActividad } from '@/types/historial'

const pad = (n: number) => String(n).padStart(2, '0')

function fechaHaceDias(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Generador pseudo-aleatorio determinista: los datos de demo son siempre iguales.
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const PARCELAS = ['Parcela Norte', 'Parcela Sur', 'Parcela Este', 'Parcela Oeste']
const CULTIVOS = ['Maíz', 'Tomate', 'Yuca', 'Plátano', 'Ají']

/** Genera ~90 días de actividades ficticias. Todas llevan `es_demo: true`. */
export function generarDatosDemo(): Actividad[] {
  const rnd = mulberry32(20250324)
  const ahora = new Date().toISOString()
  const lista: Actividad[] = []
  let n = 0

  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)]

  const agregar = (
    dias: number,
    tipo: TipoActividad,
    hora: string,
    detalles: string,
    litros: number | null = null,
  ) => {
    n += 1
    lista.push({
      id: `demo-${n}`,
      tipo,
      fecha: fechaHaceDias(dias),
      hora,
      parcela: pick(PARCELAS),
      detalles,
      litros,
      es_demo: true,
      creado_en: ahora,
      actualizado_en: ahora,
    })
  }

  for (let d = 0; d < 90; d++) {
    if (rnd() < 0.55) {
      const min = 20 + Math.floor(rnd() * 25)
      const hum = 70 + Math.floor(rnd() * 15)
      agregar(d, 'riego', '18:00', `${min} min • ${hum}% humedad`, min * 25)
    }
    if (rnd() < 0.07) agregar(d, 'siembra', '07:00', pick(CULTIVOS))
    if (rnd() < 0.05) agregar(d, 'cosecha', '06:30', `${pick(CULTIVOS)} • ${40 + Math.floor(rnd() * 80)} kg`)
    if (rnd() < 0.08) agregar(d, 'fertilizacion', '08:00', 'Fertilizante NPK 15-15-15')
    if (rnd() < 0.04) agregar(d, 'plagas', '09:00', 'Aplicación preventiva')
    if (rnd() < 0.03) agregar(d, 'mantenimiento', '10:00', 'Revisión de bomba y mangueras')
  }
  return lista
}