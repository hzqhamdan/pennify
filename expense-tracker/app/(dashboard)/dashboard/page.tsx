import { getExpenses } from '@/lib/actions/expenses'
import { SummaryCards } from '@/components/dashboard/SummaryCards'
import { SpendingByCategory } from '@/components/dashboard/SpendingByCategory'
import { SpendingOverTime } from '@/components/dashboard/SpendingOverTime'
import { TopMerchants } from '@/components/dashboard/TopMerchants'
import { ExportButton } from '@/components/shared/ExportButton'
import { format, startOfMonth, endOfMonth, startOfYear, subMonths } from 'date-fns'

export default async function DashboardPage() {
  const now = new Date()
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd')
  const monthEnd = format(endOfMonth(now), 'yyyy-MM-dd')
  const lastMonthStart = format(startOfMonth(subMonths(now, 1)), 'yyyy-MM-dd')
  const lastMonthEnd = format(endOfMonth(subMonths(now, 1)), 'yyyy-MM-dd')
  const yearStart = format(startOfYear(now), 'yyyy-MM-dd')

  const [thisMonth, lastMonth, thisYear] = await Promise.all([
    getExpenses(monthStart, monthEnd),
    getExpenses(lastMonthStart, lastMonthEnd),
    getExpenses(yearStart, monthEnd),
  ])

  const totalThisMonth = thisMonth.reduce((s, e) => s + e.amount, 0)
  const totalLastMonth = lastMonth.reduce((s, e) => s + e.amount, 0)
  const totalThisYear = thisYear.reduce((s, e) => s + e.amount, 0)

  const categoryMap = new Map<string, { name: string; value: number; color: string }>()
  thisMonth.forEach(e => {
    const key = e.category?.name ?? 'Others'
    const color = e.category?.color ?? '#6b7280'
    const ex = categoryMap.get(key)
    if (ex) ex.value += e.amount
    else categoryMap.set(key, { name: key, value: e.amount, color })
  })
  const categoryData = Array.from(categoryMap.values()).sort((a, b) => b.value - a.value)

  const dailyMap = new Map<string, number>()
  thisMonth.forEach(e => {
    const d = e.date.substring(0, 10)
    dailyMap.set(d, (dailyMap.get(d) ?? 0) + e.amount)
  })
  const timeData = Array.from(dailyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date: format(new Date(date), 'dd MMM'), amount }))

  const merchantMap = new Map<string, number>()
  thisYear.forEach(e => {
    const m = e.merchant ?? e.description ?? 'Unknown'
    merchantMap.set(m, (merchantMap.get(m) ?? 0) + e.amount)
  })
  const merchantData = Array.from(merchantMap.entries())
    .sort(([, a], [, b]) => b - a).slice(0, 8)
    .map(([merchant, total]) => ({ merchant, total }))

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">{format(now, 'MMMM yyyy')}</p>
        </div>
        <ExportButton from={monthStart} to={monthEnd} />
      </div>
      <SummaryCards totalThisMonth={totalThisMonth} totalLastMonth={totalLastMonth}
        totalThisYear={totalThisYear} transactionCount={thisMonth.length} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SpendingByCategory data={categoryData} />
        <SpendingOverTime data={timeData} />
      </div>
      <TopMerchants data={merchantData} />
    </div>
  )
}
