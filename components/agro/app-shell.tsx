'use client'

import { createContext, useContext, useState } from 'react'
import { Sidebar } from './sidebar'
import { WaveDecoration } from './wave-decoration'

const MobileMenuContext = createContext<() => void>(() => {})

export function useOpenMenu() {
  return useContext(MobileMenuContext)
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-dvh p-0 md:p-3">
      <div className="relative flex min-h-dvh overflow-hidden bg-white shadow-xl md:min-h-[calc(100dvh-1.5rem)] md:rounded-2xl">
        <Sidebar open={open} onClose={() => setOpen(false)} />
        <div className="relative flex min-w-0 flex-1 flex-col">
          <MobileMenuContext.Provider value={() => setOpen(true)}>
            <main className="relative z-10 flex-1 px-4 pb-24 pt-4 md:px-6 md:pt-5">{children}</main>
          </MobileMenuContext.Provider>
          <WaveDecoration />
        </div>
      </div>
    </div>
  )
}
