import { getExpenses } from '@/lib/actions/expenses'
import { SpendingByCategory } from '@/components/dashboard/SpendingByCategory'
import { SpendingOverTime } from '@/components/dashboard/SpendingOverTime'
import { ExportButton } from '@/components/shared/ExportButton'
import { formatCurrency } from '@/lib/utils'
import { format, startOfMonth, endOfMonth } from 'date-fns'

type Props = { searchParams: Promise<{ from?: string; to?: string }> }

export default async function ReportsPage({ searchParams }: Props) {
  const params = await searchParams
  const now = new Date()
  const from = params.from ?? format(startOfMonth(now), 'yyyy-MM-dd')
  const to = params.to ?? format(endOfMonth(now), 'yyyy-MM-dd')

  const expenses = await getExpenses(from, to)
  const total = expenses.reduce((s, e) => s + e.amount, 0)

  const categoryMap = new Map<string, { name: string; value: number; color: string }>()
  expenses.forEach(e => {
    const key = e.category?.name ?? 'Others'
    const color = (e as any).category?.color ?? '#6b7280'
    const ex = categoryMap.get(key)
    if (ex) ex.value += e.amount
    else categoryMap.set(key, { name: key, value: e.amount, color })
  })
  const categoryData = Array.from(categoryMap.values()).sort((a, b) => b.value - a.value)

  const dailyMap = new Map<string, number>()
  expenses.forEach(e => {
    const d = e.date.substring(0, 10)
    dailyMap.set(d, (dailyMap.get(d) ?? 0) + e.amount)
  })
  const timeData = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date: format(new Date(date), 'dd MMM'), amount }))

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-xl md:text-2xl font-bold">Reports</h1>
        <ExportButton from={from} to={to} />
      </div>

      <form className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
        <div>
          <label className="block text-xs text-muted-foreground mb-1">From</label>
          <input name="from" type="date" defaultValue={from}
            className="border rounded px-3 py-2 text-sm bg-background min-h-[44px] w-full sm:w-auto" />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">To</label>
          <input name="to" type="date" defaultValue={to}
            className="border rounded px-3 py-2 text-sm bg-background min-h-[44px] w-full sm:w-auto" />
        </div>
        <button type="submit"
          className="px-4 py-2 rounded bg-primary text-primary-foreground text-sm min-h-[44px] w-full sm:w-auto">
          Filter
        </button>
      </form>

      <div className="p-4 bg-muted rounded-lg">
        <p className="text-sm text-muted-foreground">Total for period</p>
        <p className="text-2xl md:text-3xl font-bold">{formatCurrency(total)}</p>
        <p className="text-sm text-muted-foreground">{expenses.length} transactions</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SpendingByCategory data={categoryData} />
        <SpendingOverTime data={timeData} />
      </div>

      {categoryData.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Top Categories</p>
          {categoryData.slice(0, 5).map(c => (
            <div key={c.name} className="flex justify-between items-center border rounded p-3">
              <span style={{ color: c.color }} className="font-medium text-sm">{c.name}</span>
              <span className="font-semibold text-sm">{formatCurrency(c.value)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
