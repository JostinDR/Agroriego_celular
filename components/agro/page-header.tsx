'use client'

import Image from 'next/image'
import { Bell, Menu } from 'lucide-react'
import { useOpenMenu } from './app-shell'

export function TopActions({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        aria-label="Notificaciones"
        className={dark ? 'text-agro-950' : 'text-agro-950'}
      >
        <Bell className="size-5" strokeWidth={2.2} />
      </button>
      <Image
        src="/images/avatar.png"
        alt="Perfil de usuario"
        width={36}
        height={36}
        className="size-9 rounded-full object-cover ring-2 ring-white"
      />
    </div>
  )
}

export function MenuButton() {
  const openMenu = useOpenMenu()
  return (
    <button
      type="button"
      onClick={openMenu}
      aria-label="Abrir menú"
      className="text-agro-950 md:hidden"
    >
      <Menu className="size-6" />
    </button>
  )
}

export function PageHeader({
  icon,
  title,
  subtitle,
  action,
  showTopActions = false,
}: {
  icon: React.ReactNode
  title: string
  subtitle: string
  action?: React.ReactNode
  showTopActions?: boolean
}) {
  return (
    <header className="mb-5 flex flex-col gap-4">
      <div className="flex items-center justify-between md:hidden">
        <MenuButton />
        <TopActions />
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="text-agro-500">{icon}</div>
          <div>
            <h1 className="text-xl font-bold text-agro-950">{title}</h1>
            <p className="text-sm text-neutral-600">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {action}
          {showTopActions && (
            <div className="hidden md:block">
              <TopActions />
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
