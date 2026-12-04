import type { Actividad, Filtros } from '@/types/historial'
import { TIPOS } from './config'
import { formatearFecha, formatearHora, hoyISO, resumenFiltros } from './utils'

const nombreArchivo = (esDemo: boolean) =>
  `historial-agroriego${esDemo ? '-DEMO' : ''}-${hoyISO()}`

function filas(registros: Actividad[]) {
  return registros.map((r) => ({
    fecha: formatearFecha(r.fecha),
    hora: formatearHora(r.hora),
    actividad: TIPOS[r.tipo].label,
    parcela: r.parcela,
    detalles: r.detalles || '-',
    litros: r.litros ?? '',
  }))
}

/** `registros` debe ser la lista YA filtrada. */
export async function exportarPDF(registros: Actividad[], filtros: Filtros, esDemo: boolean) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
  const ancho = doc.internal.pageSize.getWidth()

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(22, 101, 52)
  doc.text('AgroRiego - Historial de Actividades', 40, 44)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(80)
  doc.text(`Generado el ${formatearFecha(hoyISO())}  |  ${registros.length} registro(s)`, 40, 62)
  doc.text(resumenFiltros(filtros), 40, 76)

  let inicioY = 92
  if (esDemo) {
    doc.setTextColor(180, 83, 9)
    doc.setFont('helvetica', 'bold')
    doc.text('DATOS DE DEMOSTRACION - no son registros reales', 40, 92)
    inicioY = 108
  }

  autoTable(doc, {
    startY: inicioY,
    head: [['Fecha', 'Hora', 'Actividad', 'Parcela', 'Detalles', 'Agua (L)']],
    body: filas(registros).map((f) => [f.fecha, f.hora, f.actividad, f.parcela, f.detalles, String(f.litros)]),
    styles: { fontSize: 9, cellPadding: 5 },
    headStyles: { fillColor: [22, 101, 52], textColor: 255 },
    alternateRowStyles: { fillColor: [240, 253, 244] },
    columnStyles: { 5: { halign: 'right' } },
    margin: { left: 40, right: 40 },
  })

  const paginas = doc.getNumberOfPages()
  for (let i = 1; i <= paginas; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(120)
    doc.text(`Página ${i} de ${paginas}`, ancho - 40, doc.internal.pageSize.getHeight() - 20, {
      align: 'right',
    })
  }

  doc.save(`${nombreArchivo(esDemo)}.pdf`)
}

export async function exportarExcel(registros: Actividad[], filtros: Filtros, esDemo: boolean) {
  const XLSX = await import('xlsx')

  const datos = filas(registros).map((f) => ({
    Fecha: f.fecha,
    Hora: f.hora,
    Actividad: f.actividad,
    Parcela: f.parcela,
    Detalles: f.detalles,
    'Agua (L)': f.litros,
  }))

  const hoja = XLSX.utils.json_to_sheet(datos)
  hoja['!cols'] = [{ wch: 12 }, { wch: 10 }, { wch: 26 }, { wch: 18 }, { wch: 36 }, { wch: 10 }]

  const info = XLSX.utils.aoa_to_sheet([
    ['AgroRiego - Historial de Actividades'],
    ['Generado', formatearFecha(hoyISO())],
    ['Registros', registros.length],
    ['Filtros', resumenFiltros(filtros)],
    ...(esDemo ? [['Aviso', 'DATOS DE DEMOSTRACION - no son registros reales']] : []),
  ])
  info['!cols'] = [{ wch: 14 }, { wch: 60 }]

  const libro = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(libro, hoja, 'Historial')
  XLSX.utils.book_append_sheet(libro, info, 'Resumen')
  XLSX.writeFile(libro, `${nombreArchivo(esDemo)}.xlsx`)
}