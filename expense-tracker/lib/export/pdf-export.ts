import type { Expense } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'

export async function exportToPdf(expenses: Expense[], title = 'Expense Report'): Promise<Buffer> {
  const jsPDF = (await import('jspdf')).default
  const autoTable = (await import('jspdf-autotable')).default
  const doc = new jsPDF()

  doc.setFontSize(16)
  doc.text(title, 14, 20)
  doc.setFontSize(10)
  doc.text(`Generated: ${new Date().toLocaleDateString('ms-MY')}`, 14, 28)

  const total = expenses.reduce((s, e) => s + e.amount, 0)

  autoTable(doc, {
    startY: 35,
    head: [['Date', 'Merchant', 'Description', 'Category', 'Amount']],
    body: expenses.map(e => [
      formatDate(e.date),
      e.merchant ?? '—',
      e.description ?? '—',
      (e as any).category?.name ?? '—',
      formatCurrency(e.amount),
    ]),
    foot: [['', '', '', 'Total', formatCurrency(total)]],
    styles: { fontSize: 9 },
    headStyles: { fillColor: [37, 99, 235] },
    footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
  })

  return Buffer.from(doc.output('arraybuffer'))
}
