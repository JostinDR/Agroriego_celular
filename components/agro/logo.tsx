export function LeafMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="leaf-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8be07a" />
          <stop offset="1" stopColor="#2f9e44" />
        </linearGradient>
      </defs>
      <path d="M24 42C24 30 20 20 6 14c0 14 6 24 18 28Z" fill="url(#leaf-a)" />
      <path d="M24 42c0-12 4-22 18-28 0 14-6 24-18 28Z" fill="#4cb865" />
      <path d="M24 42V24" stroke="#0d4222" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <LeafMark className="size-8" />
      <span className="text-lg font-bold tracking-tight">AgroRiego</span>
    </div>
  )
}
