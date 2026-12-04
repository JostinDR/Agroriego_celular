'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Eye, Pencil, Plus, Search, Sprout, Trash2, X } from 'lucide-react'
import {
  CultivoIcon,
  cultivosCatalog,
  findCultivo,
  initialSiembras,
  type CultivoOption,
  type Estado,
  type Etapa,
  type Siembra,
} from '@/components/agro/cultivos'
import { PageHeader } from '@/components/agro/page-header'

const etapas: Etapa[] = ['Germinación', 'Crecimiento', 'Desarrollo', 'Lista para cosecha']
const estados: Estado[] = ['Saludable', 'Requiere atención', 'Enfermo']

const etapaClass: Record<Etapa, string> = {
  Germinación: 'bg-amber-100 text-amber-700',
  Crecimiento: 'bg-agro-100 text-agro-700',
  Desarrollo: 'bg-sky-100 text-sky-700',
  'Lista para cosecha': 'bg-violet-100 text-violet-700',
}

const estadoClass: Record<Estado, string> = {
  Saludable: 'bg-agro-100 text-agro-700',
  'Requiere atención': 'bg-amber-100 text-amber-700',
  Enfermo: 'bg-red-100 text-red-700',
}

const defaultParcelas = ['Parcela Norte', 'Parcela Sur', 'Parcela Este']

function formatFecha(iso: string) {
  const [y, m, d] = iso.split('-')
  return y && m && d ? `${d}/${m}/${y}` : iso
}

function todayISO() {
  const t = new Date()
  const mm = String(t.getMonth() + 1).padStart(2, '0')
  const dd = String(t.getDate()).padStart(2, '0')
  return `${t.getFullYear()}-${mm}-${dd}`
}

function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key)
      if (saved) setValue(JSON.parse(saved))
    } catch {}
    setLoaded(true)
  }, [key])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }, [key, value, loaded])

  return [value, setValue] as const
}

type ModalState =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; siembra: Siembra }
  | { type: 'details'; siembra: Siembra }
  | { type: 'delete'; siembra: Siembra }

export default function SiembrasPage() {
  const [siembras, setSiembras] = usePersistentState<Siembra[]>('agroriego:siembras', initialSiembras)
  const [parcelaNames, setParcelaNames] = useState<string[]>(defaultParcelas)
  const [modal, setModal] = useState<ModalState>({ type: 'closed' })

  const close = () => setModal({ type: 'closed' })

  const [query, setQuery] = useState('')

  // Conteos (siempre sobre todas las siembras, no sobre la búsqueda)
  const countEtapa = (e: Etapa) => siembras.filter((s) => s.etapa === e).length
  const countEstado = (e: Estado) => siembras.filter((s) => s.estado === e).length

  // Busca por cultivo, parcela, etapa o estado, sin importar tildes ni mayúsculas
  const norm = (t: string) =>
    t
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
  const q = norm(query)
  const filtered = q
    ? siembras.filter((s) =>
        [s.cultivo, s.parcela, s.etapa, s.estado, formatFecha(s.fecha)].some((v) =>
          norm(v).includes(q),
        ),
      )
    : siembras

  // Lee los nombres de las parcelas guardadas en la página de Parcelas
  useEffect(() => {
    try {
      const saved = localStorage.getItem('agroriego:parcelas')
      if (saved) {
        const names = (JSON.parse(saved) as { name: string }[]).map((p) => p.name)
        if (names.length) setParcelaNames(names)
      }
    } catch {}
  }, [])

  function handleSave(data: Omit<Siembra, 'id'>) {
    if (modal.type === 'edit') {
      const id = modal.siembra.id
      setSiembras((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)))
    } else {
      setSiembras((prev) => [...prev, { id: crypto.randomUUID(), ...data }])
    }
    close()
  }

  function handleDelete() {
    if (modal.type !== 'delete') return
    const id = modal.siembra.id
    setSiembras((prev) => prev.filter((s) => s.id !== id))
    close()
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        icon={<Sprout className="size-9" strokeWidth={2.4} />}
        title="Siembras"
        subtitle="Seguimiento de tus cultivos"
        action={
          <button
            type="button"
            onClick={() => setModal({ type: 'create' })}
            className="inline-flex items-center gap-2 rounded-lg bg-agro-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-agro-700"
          >
            <Plus className="size-4" />
            Nueva Siembra
          </button>
        }
      />

      <section aria-label="Resumen de siembras" className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <TotalCard total={siembras.length} />
        <GroupCard
          title="Etapas iniciales"
          rows={(['Germinación', 'Crecimiento'] as Etapa[]).map((e) => ({
            label: e,
            count: countEtapa(e),
            badge: etapaClass[e],
          }))}
        />
        <GroupCard
          title="Etapas avanzadas"
          rows={(['Desarrollo', 'Lista para cosecha'] as Etapa[]).map((e) => ({
            label: e,
            count: countEtapa(e),
            badge: etapaClass[e],
          }))}
        />
        <GroupCard
          title="Salud del cultivo"
          rows={estados.map((e) => ({
            label: e,
            count: countEstado(e),
            badge: estadoClass[e],
          }))}
        />
      </section>

      <div className="mb-4 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por cultivo, parcela, etapa o estado"
            aria-label="Buscar siembras"
            className="w-full rounded-xl border border-transparent bg-white py-2.5 pl-10 pr-4 text-sm text-neutral-900 shadow-[0_4px_16px_rgba(0,0,0,0.08)] outline-none placeholder:text-neutral-500 focus:border-agro-500 focus:ring-2 focus:ring-agro-100"
          />
        </div>
        {q && (
          <span className="shrink-0 text-xs text-neutral-600">
            {filtered.length} de {siembras.length}
          </span>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-neutral-50 text-neutral-900">
            <tr>
              {['Cultivo', 'Parcela', 'Fecha de siembra', 'Etapa', 'Estado'].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
              <th scope="col" className="px-4 py-3 text-center font-semibold">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-neutral-800">
            {siembras.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-neutral-600">
                  Aún no tienes siembras. Registra la primera con “Nueva Siembra”.
                </td>
              </tr>
            )}
            {siembras.length > 0 && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-neutral-600">
                  No encontramos siembras para “{query.trim()}”.{' '}
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="font-semibold text-agro-700 hover:underline"
                  >
                    Limpiar búsqueda
                  </button>
                </td>
              </tr>
            )}
            {filtered.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3.5">
                  <span className="flex items-center gap-2.5 font-medium">
                    <CultivoIcon cultivo={s.cultivo} icon={s.icon} />
                    {s.cultivo}
                  </span>
                </td>
                <td className="px-4 py-3.5">{s.parcela}</td>
                <td className="px-4 py-3.5">{formatFecha(s.fecha)}</td>
                <td className="px-4 py-3.5">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${etapaClass[s.etapa]}`}>
                    {s.etapa}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${estadoClass[s.estado]}`}>
                    {s.estado}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      aria-label={`Ver ${s.cultivo}`}
                      onClick={() => setModal({ type: 'details', siembra: s })}
                      className="text-sky-600 hover:text-sky-700"
                    >
                      <Eye className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Editar ${s.cultivo}`}
                      onClick={() => setModal({ type: 'edit', siembra: s })}
                      className="text-blue-700 hover:text-blue-800"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${s.cultivo}`}
                      onClick={() => setModal({ type: 'delete', siembra: s })}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(modal.type === 'create' || modal.type === 'edit') && (
        <Modal title={modal.type === 'create' ? 'Nueva siembra' : 'Editar siembra'} onClose={close}>
          <SiembraForm
            initial={modal.type === 'edit' ? modal.siembra : undefined}
            parcelas={parcelaNames}
            onCancel={close}
            onSubmit={handleSave}
          />
        </Modal>
      )}

      {modal.type === 'details' && (
        <Modal title={`Siembra de ${modal.siembra.cultivo}`} onClose={close}>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <Detail label="Cultivo">
              <span className="flex items-center gap-2">
                <CultivoIcon cultivo={modal.siembra.cultivo} icon={modal.siembra.icon} />
                {modal.siembra.cultivo}
              </span>
            </Detail>
            <Detail label="Parcela">{modal.siembra.parcela}</Detail>
            <Detail label="Fecha de siembra">{formatFecha(modal.siembra.fecha)}</Detail>
            <Detail label="Etapa">
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${etapaClass[modal.siembra.etapa]}`}>
                {modal.siembra.etapa}
              </span>
            </Detail>
            <Detail label="Estado">
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${estadoClass[modal.siembra.estado]}`}>
                {modal.siembra.estado}
              </span>
            </Detail>
          </dl>
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModal({ type: 'edit', siembra: modal.siembra })}
              className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-200"
            >
              <Pencil className="size-3.5" />
              Editar
            </button>
            <button
              type="button"
              onClick={close}
              className="rounded-md bg-agro-600 px-3 py-2 text-sm font-semibold text-white hover:bg-agro-700"
            >
              Cerrar
            </button>
          </div>
        </Modal>
      )}

      {modal.type === 'delete' && (
        <Modal title="Eliminar siembra" onClose={close}>
          <p className="text-sm text-neutral-700">
            ¿Seguro que quieres eliminar la siembra de <strong>{modal.siembra.cultivo}</strong> en{' '}
            <strong>{modal.siembra.parcela}</strong>? Esta acción no se puede deshacer.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              className="rounded-md bg-neutral-100 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-200"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Eliminar
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function TotalCard({ total }: { total: number }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-agro-100 text-agro-700">
        <Sprout className="size-5" strokeWidth={2.4} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-neutral-600">Total de siembras</p>
        <p className="text-xl font-bold leading-tight text-neutral-900">{total}</p>
      </div>
    </div>
  )
}

function GroupCard({
  title,
  rows,
}: {
  title: string
  rows: { label: string; count: number; badge: string }[]
}) {
  return (
    <div className="rounded-xl bg-white p-3.5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <p className="mb-2 text-xs text-neutral-600">{title}</p>
      <ul className="space-y-1.5">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.badge}`}>
              {r.label}
            </span>
            <span className="text-base font-bold text-neutral-900">{r.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-neutral-500">{label}</dt>
      <dd className="mt-0.5 font-semibold text-neutral-900">{children}</dd>
    </div>
  )
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function SiembraForm({
  initial,
  parcelas,
  onSubmit,
  onCancel,
}: {
  initial?: Siembra
  parcelas: string[]
  onSubmit: (data: Omit<Siembra, 'id'>) => void
  onCancel: () => void
}) {
  // Si la parcela de la siembra ya no existe en la lista, se conserva como opción
  const options =
    initial && !parcelas.includes(initial.parcela) ? [initial.parcela, ...parcelas] : parcelas

  const [cultivo, setCultivo] = useState(initial?.cultivo ?? '')
  const [icon, setIcon] = useState(initial ? findCultivo(initial.cultivo, initial.icon).key : 'maiz')
  const [parcela, setParcela] = useState(initial?.parcela ?? options[0] ?? '')

  // Al elegir un logo, rellena el nombre si está vacío o si tenía el nombre de otro logo
  function pickCultivo(c: CultivoOption) {
    setIcon(c.key)
    if (c.key !== 'otro' && (!cultivo.trim() || cultivosCatalog.some((x) => x.name === cultivo))) {
      setCultivo(c.name)
    }
    if (c.key === 'otro' && cultivosCatalog.some((x) => x.name === cultivo)) {
      setCultivo('')
    }
  }
  const [fecha, setFecha] = useState(initial?.fecha ?? todayISO())
  const [etapa, setEtapa] = useState<Etapa>(initial?.etapa ?? 'Germinación')
  const [estado, setEstado] = useState<Estado>(initial?.estado ?? 'Saludable')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!cultivo.trim()) return setError('Escribe el nombre del cultivo.')
    if (!parcela) return setError('Selecciona una parcela.')
    if (!fecha) return setError('Selecciona la fecha de siembra.')
    onSubmit({ cultivo: cultivo.trim(), icon, parcela, fecha, etapa, estado })
  }

  const inputClass =
    'mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-agro-500 focus:ring-2 focus:ring-agro-100'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <fieldset>
        <legend className="text-sm font-medium text-neutral-700">Logo del cultivo</legend>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {cultivosCatalog.map((c) => {
            const selected = c.key === icon
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={selected}
                aria-label={c.name}
                title={c.name}
                onClick={() => pickCultivo(c)}
                className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[11px] ${
                  selected
                    ? 'border-agro-500 bg-agro-50 font-semibold text-agro-700'
                    : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                <c.Icon className={`size-5 ${c.color}`} strokeWidth={2.6} />
                {c.name}
              </button>
            )
          })}
        </div>
      </fieldset>
      <label className="block text-sm font-medium text-neutral-700">
        Nombre del cultivo
        <input
          value={cultivo}
          onChange={(e) => setCultivo(e.target.value)}
          placeholder="Ej. Maíz"
          className={inputClass}
          autoFocus
        />
      </label>
      <label className="block text-sm font-medium text-neutral-700">
        Parcela
        <select value={parcela} onChange={(e) => setParcela(e.target.value)} className={inputClass}>
          {options.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium text-neutral-700">
        Fecha de siembra
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={inputClass} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium text-neutral-700">
          Etapa
          <select value={etapa} onChange={(e) => setEtapa(e.target.value as Etapa)} className={inputClass}>
            {etapas.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-neutral-700">
          Estado
          <select value={estado} onChange={(e) => setEstado(e.target.value as Estado)} className={inputClass}>
            {estados.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md bg-neutral-100 px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-200"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="rounded-md bg-agro-600 px-3 py-2 text-sm font-semibold text-white hover:bg-agro-700"
        >
          {initial ? 'Guardar cambios' : 'Registrar siembra'}
        </button>
      </div>
    </form>
  )
}