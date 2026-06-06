import type { Expense } from '@/types'

export function exportToCsv(expenses: Expense[]): string {
  const headers = ['Date', 'Merchant', 'Description', 'Category', 'Amount', 'Currency', 'Source']
  const rows = expenses.map(e => [
    e.date,
    e.merchant ?? '',
    e.description ?? '',
    (e as any).category?.name ?? '',
    e.amount,
    e.currency,
    e.source
  ])
  return [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
}
