'use client'

import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import Image from 'next/image'
import {
  CheckCircle2,
  ImagePlus,
  MapPin,
  PauseCircle,
  Pencil,
  Plus,
  Ruler,
  Search,
  Sprout,
  Trash2,
  X,
} from 'lucide-react'
import { PageHeader } from '@/components/agro/page-header'
import { AgroRiegoMap } from '@/components/agro/map/agroriego-map'
import {
  CultivoIcon,
  deleteSiembrasOfParcela,
  readSiembras,
  renameParcelaInSiembras,
  type Siembra,
} from '@/components/agro/cultivos'

type Estado = 'Activa' | 'Inactiva'

type Parcela = {
  id: string
  name: string
  area: number // hectáreas
  estado: Estado
  image?: string
}

const initialParcelas: Parcela[] = [
  { id: '1', name: 'Parcela Norte', area: 2.5, estado: 'Activa', image: '/images/parcela-norte.png' },
  { id: '2', name: 'Parcela Sur', area: 1.8, estado: 'Activa', image: '/images/parcela-sur.png' },
  { id: '3', name: 'Parcela Este', area: 1.2, estado: 'Activa', image: '/images/parcela-este.png' },
]

type ModalState =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; parcela: Parcela }
  | { type: 'details'; parcela: Parcela }
  | { type: 'delete'; parcela: Parcela }

function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial)
  const [loaded, setLoaded] = useState(false)

  // Al montar, lee lo guardado en el navegador
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key)
      if (saved) setValue(JSON.parse(saved))
    } catch {}
    setLoaded(true)
  }, [key])

  // Cada vez que cambia el valor, lo guarda
  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }, [key, value, loaded])

  return [value, setValue] as const
}

export default function ParcelasPage() {
  const [parcelas, setParcelas] = usePersistentState<Parcela[]>(
    'agroriego:parcelas',
    initialParcelas,
  )
  const [modal, setModal] = useState<ModalState>({ type: 'closed' })
  const [siembras, setSiembras] = useState<Siembra[]>([])

  // Lee las siembras registradas en la página de Siembras
  useEffect(() => {
    setSiembras(readSiembras())
  }, [])

  const siembrasDe = (parcelaName: string) => siembras.filter((s) => s.parcela === parcelaName)

  const [query, setQuery] = useState('')

  // Resumen (siempre sobre todas las parcelas, no sobre la búsqueda)
  const totalHa = Math.round(parcelas.reduce((sum, p) => sum + p.area, 0) * 100) / 100
  const activas = parcelas.filter((p) => p.estado === 'Activa').length
  const inactivas = parcelas.length - activas

  // Busca por nombre de parcela o por cultivo sembrado, sin importar tildes ni mayúsculas
  const norm = (t: string) =>
    t
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
  const q = norm(query)
  const filtered = q
    ? parcelas.filter(
        (p) =>
          norm(p.name).includes(q) || siembrasDe(p.name).some((s) => norm(s.cultivo).includes(q)),
      )
    : parcelas

  const close = () => setModal({ type: 'closed' })

  function handleSave(data: { name: string; area: number; estado: Estado; image?: string }) {
    if (modal.type === 'edit') {
      const id = modal.parcela.id
      if (data.name !== modal.parcela.name) {
        setSiembras(renameParcelaInSiembras(modal.parcela.name, data.name))
      }
      setParcelas((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)))
    } else {
      setParcelas((prev) => [...prev, { id: crypto.randomUUID(), ...data }])
    }
    close()
  }

  function handleDelete() {
    if (modal.type !== 'delete') return
    const id = modal.parcela.id
    setSiembras(deleteSiembrasOfParcela(modal.parcela.name))
    setParcelas((prev) => prev.filter((p) => p.id !== id))
    close()
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        icon={<Sprout className="size-9" strokeWidth={2.4} />}
        title="Parcelas"
        subtitle="Gestiona tus terrenos agrícolas"
        showTopActions
        action={
          <button
            type="button"
            onClick={() => setModal({ type: 'create' })}
            className="inline-flex items-center gap-2 rounded-lg bg-agro-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-agro-700"
          >
            <Plus className="size-4" />
            Nueva Parcela
          </button>
        }
      />

      <section aria-label="Resumen de parcelas" className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={<Sprout className="size-5" strokeWidth={2.4} />}
          label="Total de parcelas"
          value={String(parcelas.length)}
          tone="bg-agro-100 text-agro-700"
        />
        <StatCard
          icon={<Ruler className="size-5" strokeWidth={2.4} />}
          label="Hectáreas"
          value={`${totalHa} ha`}
          tone="bg-sky-100 text-sky-700"
        />
        <StatCard
          icon={<CheckCircle2 className="size-5" strokeWidth={2.4} />}
          label="Activas"
          value={String(activas)}
          tone="bg-agro-100 text-agro-700"
        />
        <StatCard
          icon={<PauseCircle className="size-5" strokeWidth={2.4} />}
          label="Inactivas"
          value={String(inactivas)}
          tone="bg-neutral-200 text-neutral-600"
        />
      </section>

      <div className="mb-4 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre de parcela o cultivo"
            aria-label="Buscar parcelas"
            className="w-full rounded-xl border border-transparent bg-white py-2.5 pl-10 pr-4 text-sm text-neutral-900 shadow-[0_4px_16px_rgba(0,0,0,0.08)] outline-none placeholder:text-neutral-500 focus:border-agro-500 focus:ring-2 focus:ring-agro-100"
          />
        </div>
        {q && (
          <span className="shrink-0 text-xs text-neutral-600">
            {filtered.length} de {parcelas.length}
          </span>
        )}
      </div>

      {parcelas.length > 0 && filtered.length === 0 && (
        <div className="rounded-xl bg-white p-10 text-center text-sm text-neutral-600 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
          No encontramos parcelas para “{query.trim()}”.{' '}
          <button
            type="button"
            onClick={() => setQuery('')}
            className="font-semibold text-agro-700 hover:underline"
          >
            Limpiar búsqueda
          </button>
        </div>
      )}

      {parcelas.length === 0 && (
        <div className="rounded-xl bg-white p-10 text-center text-sm text-neutral-600 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
          Aún no tienes parcelas. Crea la primera con el botón “Nueva Parcela”.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <article
            key={p.id}
            className="overflow-hidden rounded-xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
          >
            <ParcelaImage parcela={p} />
            <div className="p-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-neutral-900">{p.name}</h2>
                <span
                  className={
                    p.estado === 'Activa'
                      ? 'rounded-full bg-agro-100 px-2.5 py-0.5 text-xs font-semibold text-agro-700'
                      : 'rounded-full bg-neutral-200 px-2.5 py-0.5 text-xs font-semibold text-neutral-600'
                  }
                >
                  {p.estado}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-700">
                <MapPin className="size-4 fill-neutral-800 text-white" />
                {p.area} ha
              </p>
              <div className="mt-2 flex min-h-6 flex-wrap items-center gap-1.5">
                {siembrasDe(p.name).length === 0 ? (
                  <span className="text-xs text-neutral-500">Sin cultivo sembrado</span>
                ) : (
                  siembrasDe(p.name).map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-800"
                    >
                      <CultivoIcon cultivo={s.cultivo} icon={s.icon} className="size-3.5" />
                      {s.cultivo}
                    </span>
                  ))
                )}
              </div>
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModal({ type: 'details', parcela: p })}
                  className="rounded-md border border-agro-500 px-2.5 py-1.5 text-xs font-semibold text-agro-700 hover:bg-agro-50"
                >
                  Ver detalles
                </button>
                <button
                  type="button"
                  onClick={() => setModal({ type: 'edit', parcela: p })}
                  className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2.5 py-1.5 text-xs text-neutral-700 hover:bg-neutral-200"
                >
                  <Pencil className="size-3" />
                  Editar
                </button>
                <button
                  type="button"
                  aria-label={`Eliminar ${p.name}`}
                  onClick={() => setModal({ type: 'delete', parcela: p })}
                  className="rounded-md bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Mapa de parcelas: dibujar, editar y eliminar límites sobre el mapa real */}
      <section aria-label="Mapa de parcelas" className="mt-8 pb-24">
        <h2 className="mb-3 text-lg font-semibold text-neutral-900">Mapa de parcelas</h2>
        <AgroRiegoMap modo="editar" mostrarIndicadores={false} />
      </section>

      {(modal.type === 'create' || modal.type === 'edit') && (
        <Modal title={modal.type === 'create' ? 'Nueva parcela' : 'Editar parcela'} onClose={close}>
          <ParcelaForm
            initial={modal.type === 'edit' ? modal.parcela : undefined}
            onCancel={close}
            onSubmit={handleSave}
          />
        </Modal>
      )}

      {modal.type === 'details' && (
        <Modal title={modal.parcela.name} onClose={close}>
          <div className="overflow-hidden rounded-lg">
            <ParcelaImage parcela={modal.parcela} />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-neutral-500">Superficie</dt>
              <dd className="font-semibold text-neutral-900">{modal.parcela.area} ha</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Estado</dt>
              <dd className="font-semibold text-neutral-900">{modal.parcela.estado}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-neutral-500">Cultivos sembrados</dt>
              <dd className="mt-1">
                {siembrasDe(modal.parcela.name).length === 0 ? (
                  <span className="text-neutral-600">Ninguno todavía. Regístralo en Siembras.</span>
                ) : (
                  <ul className="space-y-1.5">
                    {siembrasDe(modal.parcela.name).map((s) => (
                      <li key={s.id} className="flex items-center justify-between">
                        <span className="flex items-center gap-2 font-semibold text-neutral-900">
                          <CultivoIcon cultivo={s.cultivo} icon={s.icon} />
                          {s.cultivo}
                        </span>
                        <span className="text-xs text-neutral-600">{s.etapa}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </dd>
            </div>
          </dl>
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModal({ type: 'edit', parcela: modal.parcela })}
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
        <Modal title="Eliminar parcela" onClose={close}>
          <p className="text-sm text-neutral-700">
            ¿Seguro que quieres eliminar <strong>{modal.parcela.name}</strong>? Esta acción no se
            puede deshacer.
          </p>
          {siembrasDe(modal.parcela.name).length > 0 && (
            <p className="mt-2 text-sm text-amber-700">
              También se eliminarán las {siembrasDe(modal.parcela.name).length} siembra(s) de esta
              parcela: {siembrasDe(modal.parcela.name).map((s) => s.cultivo).join(', ')}.
            </p>
          )}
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

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode
  label: string
  value: string
  tone: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${tone}`}>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-neutral-600">{label}</p>
        <p className="text-xl font-bold leading-tight text-neutral-900">{value}</p>
      </div>
    </div>
  )
}

function ParcelaImage({ parcela }: { parcela: Parcela }) {
  if (!parcela.image) {
    return (
      <div className="flex aspect-[16/9] w-full items-center justify-center bg-agro-100 text-agro-600">
        <Sprout className="size-10" />
      </div>
    )
  }
  return (
    <Image
      src={parcela.image}
      alt={`Vista de ${parcela.name}`}
      width={600}
      height={360}
      unoptimized={parcela.image.startsWith('data:')}
      className="aspect-[16/9] w-full object-cover"
    />
  )
}

// Reduce la imagen para que ocupe poco espacio en localStorage (límite ~5 MB)
function compressImage(file: File, maxWidth = 800, quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'))
    reader.onload = () => {
      const img = new window.Image()
      img.onerror = () => reject(new Error('El archivo no es una imagen válida'))
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('No se pudo procesar la imagen'))
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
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

function ParcelaForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Parcela
  onSubmit: (data: { name: string; area: number; estado: Estado; image?: string }) => void
  onCancel: () => void
}) {
  const [image, setImage] = useState<string | undefined>(initial?.image)
  const [name, setName] = useState(initial?.name ?? '')
  const [area, setArea] = useState(initial ? String(initial.area) : '')
  const [estado, setEstado] = useState<Estado>(initial?.estado ?? 'Activa')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const areaNum = parseFloat(area.replace(',', '.'))
    if (!name.trim()) return setError('Escribe un nombre para la parcela.')
    if (!Number.isFinite(areaNum) || areaNum <= 0)
      return setError('La superficie debe ser un número mayor que 0.')
    onSubmit({ name: name.trim(), area: areaNum, estado, image })
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // permite volver a elegir el mismo archivo
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('Selecciona un archivo de imagen (JPG, PNG, WebP).')
    try {
      setImage(await compressImage(file))
      setError('')
    } catch {
      setError('No se pudo cargar la imagen. Prueba con otra.')
    }
  }

  const inputClass =
    'mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 outline-none focus:border-agro-500 focus:ring-2 focus:ring-agro-100'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <span className="text-sm font-medium text-neutral-700">Foto de la parcela</span>
        <div className="mt-1 overflow-hidden rounded-lg border border-dashed border-neutral-300">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="Vista previa de la parcela" className="aspect-[16/9] w-full object-cover" />
          ) : (
            <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-1 bg-agro-50 text-agro-600">
              <Sprout className="size-8" />
              <span className="text-xs text-neutral-600">Sin foto</span>
            </div>
          )}
        </div>
        <div className="mt-2 flex gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-agro-500 px-2.5 py-1.5 text-xs font-semibold text-agro-700 hover:bg-agro-50 focus-within:ring-2 focus-within:ring-agro-100">
            <ImagePlus className="size-3.5" />
            {image ? 'Cambiar foto' : 'Subir foto'}
            <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
          </label>
          {image && (
            <button
              type="button"
              onClick={() => setImage(undefined)}
              className="rounded-md bg-neutral-100 px-2.5 py-1.5 text-xs text-neutral-700 hover:bg-neutral-200"
            >
              Quitar
            </button>
          )}
        </div>
      </div>
      <label className="block text-sm font-medium text-neutral-700">
        Nombre
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. Parcela Oeste"
          className={inputClass}
          autoFocus
        />
      </label>
      <label className="block text-sm font-medium text-neutral-700">
        Superficie (ha)
        <input
          value={area}
          onChange={(e) => setArea(e.target.value)}
          inputMode="decimal"
          placeholder="Ej. 2.5"
          className={inputClass}
        />
      </label>
      <label className="block text-sm font-medium text-neutral-700">
        Estado
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value as Estado)}
          className={inputClass}
        >
          <option value="Activa">Activa</option>
          <option value="Inactiva">Inactiva</option>
        </select>
      </label>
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
          {initial ? 'Guardar cambios' : 'Crear parcela'}
        </button>
      </div>
    </form>
  )
}