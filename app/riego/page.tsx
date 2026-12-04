import { Droplet } from 'lucide-react'
import { PageHeader } from '@/components/agro/page-header'
import { IrrigationControl } from '@/components/agro/irrigation-control'

export default function RiegoPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        icon={<Droplet className="size-9 fill-sky-500 text-sky-500" />}
        title="Control de Riego"
        subtitle="Activa o programa el riego de tus cultivos"
        showTopActions
      />
      <IrrigationControl />
    </div>
  )
}
