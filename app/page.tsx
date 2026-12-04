import Image from 'next/image'
import Link from 'next/link'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Droplet,
  Map,
  Sprout,
  type LucideIcon,
} from 'lucide-react'
import { LeafMark } from '@/components/agro/logo'
import { MenuButton, TopActions } from '@/components/agro/page-header'

function SoilIcon() {
  return (
    <svg viewBox="0 0 48 32" className="h-8 w-12" aria-hidden="true">
      <path d="M4 28 L18 6 H30 L44 28Z" fill="#b5652b" />
      <path d="M12 28 L21 6 M24 28 V6 M36 28 L27 6" stroke="#7a3d14" strokeWidth="2" />
      <path d="M2 28 H46 V31 H2Z" fill="#7a3d14" />
    </svg>
  )
}

const stats = [
  { value: '5', label: 'Cultivos', icon: <Sprout className="size-9 text-agro-500" strokeWidth={2.4} /> },
  { value: '3', label: 'Parcelas', icon: <SoilIcon /> },
  { value: '2', label: 'Riegos hoy', icon: <Droplet className="size-8 fill-sky-500 text-sky-500" /> },
]

interface Acceso {
  href: string
  titulo: string
  descripcion: string
  boton: string
  icon: LucideIcon
}

const accesos: Acceso[] = [
  {
    href: '/riego',
    titulo: 'Riego',
    descripcion: 'Activa o programa el riego de tus parcelas.',
    boton: 'Controlar riego',
    icon: Droplet,
  },
  {
    href: '/parcelas',
    titulo: 'Nueva parcela',
    descripcion: 'Registra una parcela para tu campo.',
    boton: 'Agregar parcela',
    icon: Map,
  },
  {
    href: '/siembras',
    titulo: 'Nueva siembra',
    descripcion: 'Registra un cultivo que acabas de sembrar.',
    boton: 'Registrar siembra',
    icon: Sprout,
  },
  {
    href: '/historial',
    titulo: 'Historial',
    descripcion: 'Consulta tus riegos y actividades anteriores.',
    boton: 'Ver historial',
    icon: CalendarDays,
  },
  {
    href: '/monitoreo',
    titulo: 'Monitoreo',
    descripcion: 'Revisa la humedad y el estado de tus cultivos.',
    boton: 'Ver monitoreo',
    icon: Activity,
  },
]

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl">
      <section className="relative -mx-4 -mt-4 overflow-hidden md:-mx-6 md:-mt-5">
        <Image
          src="/images/hero-campo.png"
          alt="Campo de cultivos verdes con montañas al fondo"
          width={1600}
          height={500}
          priority
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-agro-950/80 via-agro-900/40 to-transparent" />
        <div className="relative px-4 pb-24 pt-4 md:px-6 md:pt-5">
          <div className="flex items-center justify-between">
            <MenuButton />
            <span className="hidden md:block" />
            <TopActions />
          </div>
          <div className="mt-6 flex items-center gap-4 md:ml-4">
            <LeafMark className="size-16 shrink-0 md:size-20" />
            <div className="text-white">
              <h1 className="text-balance text-2xl font-bold md:text-3xl">¡Bienvenido a AgroRiego!</h1>
              <p className="mt-1 max-w-md text-pretty text-base text-white/95 md:text-lg">
                Tu aliado en el campo, cultivos más saludables con riego inteligente.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Resumen" className="relative -mt-16 grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex flex-col items-center justify-center rounded-xl bg-white px-3 py-5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
          >
            <div className="flex h-10 items-center">{s.icon}</div>
            <p className="mt-2 text-2xl font-bold text-neutral-900">{s.value}</p>
            <p className="text-sm text-neutral-700">{s.label}</p>
          </div>
        ))}
      </section>


      <section aria-labelledby="accesos-rapidos" className="mt-6">
        <h2 id="accesos-rapidos" className="mb-3 font-semibold text-neutral-900">
          Accesos rápidos
        </h2>
        <div className="flex flex-col gap-4">
          {accesos.map(({ href, titulo, descripcion, boton, icon: Icon }) => (
            <article
              key={titulo}
              className="flex flex-col overflow-hidden rounded-xl bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)] sm:flex-row sm:items-center"
            >
              <div
                aria-hidden="true"
                className="flex h-20 w-full shrink-0 items-center justify-center bg-gradient-to-br from-agro-600 to-agro-800 text-white sm:h-24 sm:w-28"
              >
                <Icon className="size-10" strokeWidth={2} />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold text-neutral-900">{titulo}</h3>
                  <p className="mt-1 text-xs text-neutral-600">{descripcion}</p>
                </div>
                <Link
                  href={href}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-agro-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-agro-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-agro-600"
                >
                  {boton}
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}