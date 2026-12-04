'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  CalendarDays,
  Droplet,
  Gauge,
  House,
  LogOut,
  Map,
  Settings,
  Sprout,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Logo } from './logo'

const navItems = [
  { href: '/', label: 'Inicio', icon: House },
  { href: '/parcelas', label: 'Parcelas', icon: Map },
  { href: '/siembras', label: 'Siembras', icon: Sprout },
  { href: '/riego', label: 'Riego', icon: Droplet },
  { href: '/monitoreo', label: 'Monitoreo', icon: Gauge },
  { href: '/historial', label: 'Historial', icon: CalendarDays },
  { href: '/configuracion', label: 'Configuración', icon: Settings },
]

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-40 bg-black/40 transition-opacity md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[220px] shrink-0 flex-col overflow-hidden bg-gradient-to-b from-agro-800 via-agro-900 to-agro-950 text-white transition-transform md:static md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between px-5 pb-6 pt-6">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-white/80 hover:bg-white/10 md:hidden"
            aria-label="Cerrar menú"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav aria-label="Principal" className="flex-1 px-3">
          <ul className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
              const Icon = item.icon
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors',
                      active
                        ? 'bg-agro-500 text-white shadow-md'
                        : 'text-white/90 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    <Icon className="size-[18px]" strokeWidth={2.4} />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="relative px-5 pb-5 pt-16">
          <Sprout
            aria-hidden="true"
            className="absolute bottom-10 right-4 size-16 text-agro-400/80"
            strokeWidth={1.6}
          />
          <button
            type="button"
            className="relative flex items-center gap-2.5 text-sm text-white/90 hover:text-white"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  )
}
