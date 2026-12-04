import {
  Apple,
  Banana,
  Bean,
  Carrot,
  Cherry,
  Citrus,
  Grape,
  LeafyGreen,
  Sprout,
  Wheat,
  type LucideIcon,
} from 'lucide-react'

// Guárdalo como: components/agro/cultivos.tsx
// Lo usan tanto la página de Parcelas como la de Siembras.

export type Etapa = 'Germinación' | 'Crecimiento' | 'Desarrollo' | 'Lista para cosecha'
export type Estado = 'Saludable' | 'Requiere atención' | 'Enfermo'

export type Siembra = {
  id: string
  cultivo: string
  icon?: string // clave del ícono en el catálogo de cultivos
  parcela: string // nombre de la parcela donde está sembrado
  fecha: string // formato ISO: yyyy-mm-dd
  etapa: Etapa
  estado: Estado
}

export const SIEMBRAS_KEY = 'agroriego:siembras'

export const initialSiembras: Siembra[] = [
  { id: '1', cultivo: 'Maíz', parcela: 'Parcela Norte', fecha: '2025-03-15', etapa: 'Crecimiento', estado: 'Saludable' },
  { id: '2', cultivo: 'Tomate', parcela: 'Parcela Sur', fecha: '2025-03-10', etapa: 'Desarrollo', estado: 'Saludable' },
  { id: '3', cultivo: 'Lechuga', parcela: 'Parcela Este', fecha: '2025-03-01', etapa: 'Lista para cosecha', estado: 'Saludable' },
]

// Lee las siembras guardadas; si nunca se han guardado, usa las de ejemplo
export function readSiembras(): Siembra[] {
  try {
    const saved = localStorage.getItem(SIEMBRAS_KEY)
    if (saved) return JSON.parse(saved) as Siembra[]
  } catch {}
  return initialSiembras
}

// Si una parcela cambia de nombre, sus siembras la siguen
export function renameParcelaInSiembras(oldName: string, newName: string): Siembra[] {
  const updated = readSiembras().map((s) => (s.parcela === oldName ? { ...s, parcela: newName } : s))
  try {
    localStorage.setItem(SIEMBRAS_KEY, JSON.stringify(updated))
  } catch {}
  return updated
}

// Si se elimina una parcela, también se eliminan sus siembras
export function deleteSiembrasOfParcela(parcelaName: string): Siembra[] {
  const remaining = readSiembras().filter((s) => s.parcela !== parcelaName)
  try {
    localStorage.setItem(SIEMBRAS_KEY, JSON.stringify(remaining))
  } catch {}
  return remaining
}

// Catálogo de cultivos: cada uno tiene su logo y color.
// En localStorage solo se guarda la clave (key), porque los íconos no se pueden guardar en JSON.
export type CultivoOption = { key: string; name: string; Icon: LucideIcon; color: string }

export const cultivosCatalog: CultivoOption[] = [
  { key: 'maiz', name: 'Maíz', Icon: Wheat, color: 'text-amber-500' },
  { key: 'tomate', name: 'Tomate', Icon: Cherry, color: 'text-red-500' },
  { key: 'lechuga', name: 'Lechuga', Icon: LeafyGreen, color: 'text-agro-500' },
  { key: 'zanahoria', name: 'Zanahoria', Icon: Carrot, color: 'text-orange-500' },
  { key: 'frijol', name: 'Frijol', Icon: Bean, color: 'text-rose-800' },
  { key: 'uva', name: 'Uva', Icon: Grape, color: 'text-purple-600' },
  { key: 'platano', name: 'Plátano', Icon: Banana, color: 'text-yellow-500' },
  { key: 'naranja', name: 'Naranja', Icon: Citrus, color: 'text-orange-400' },
  { key: 'manzana', name: 'Manzana', Icon: Apple, color: 'text-red-600' },
  { key: 'otro', name: 'Otro', Icon: Sprout, color: 'text-agro-500' },
]

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

// Busca el logo por clave guardada; si no hay (datos viejos), lo deduce por el nombre
export function findCultivo(cultivo: string, icon?: string): CultivoOption {
  return (
    cultivosCatalog.find((c) => c.key === icon) ??
    cultivosCatalog.find((c) => c.key === normalize(cultivo)) ??
    cultivosCatalog[cultivosCatalog.length - 1]
  )
}

export function CultivoIcon({
  cultivo,
  icon,
  className = 'size-5',
}: {
  cultivo: string
  icon?: string
  className?: string
}) {
  const { Icon, color } = findCultivo(cultivo, icon)
  return <Icon className={`${className} ${color}`} strokeWidth={2.6} />
}