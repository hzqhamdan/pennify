import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TiltCard } from '@/components/shared/TiltCard'
import { formatCurrency } from '@/lib/utils'
import { TrendingDown, TrendingUp, Wallet, Receipt } from 'lucide-react'

type Props = {
  totalThisMonth: number; totalLastMonth: number
  totalThisYear: number; transactionCount: number
}

export function SummaryCards({ totalThisMonth, totalLastMonth, totalThisYear, transactionCount }: Props) {
  const diff = totalThisMonth - totalLastMonth
  const diffPct = totalLastMonth > 0 ? ((diff / totalLastMonth) * 100).toFixed(1) : '0'
  const up = diff > 0

  const cards = [
    {
      label: 'This Month',
      icon: Wallet,
      value: formatCurrency(totalThisMonth),
      sub: <span className={up ? 'text-destructive' : 'text-green-500'}>
        {up ? '▲' : '▼'} {Math.abs(Number(diffPct))}% vs last month
      </span>,
    },
    {
      label: 'Last Month',
      icon: TrendingDown,
      value: formatCurrency(totalLastMonth),
      sub: null,
    },
    {
      label: 'This Year',
      icon: TrendingUp,
      value: formatCurrency(totalThisYear),
      sub: null,
    },
    {
      label: 'Transactions',
      icon: Receipt,
      value: transactionCount.toString(),
      sub: <span className="text-muted-foreground">this month</span>,
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      {cards.map(({ label, icon: Icon, value, sub }) => (
        <TiltCard key={label} intensity={6}>
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-4">
              <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-lg md:text-2xl font-bold">{value}</p>
              {sub && <p className="text-xs mt-1">{sub}</p>}
            </CardContent>
          </Card>
        </TiltCard>
      ))}
    </div>
  )
}
