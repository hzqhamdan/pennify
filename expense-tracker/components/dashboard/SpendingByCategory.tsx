'use client'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TiltCard } from '@/components/shared/TiltCard'
import { formatCurrency } from '@/lib/utils'

type Props = { data: { name: string; value: number; color: string }[] }

export function SpendingByCategory({ data }: Props) {
  if (data.length === 0) return (
    <TiltCard intensity={4}>
      <Card>
        <CardHeader><CardTitle className="text-base">Spending by Category</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">
          No data yet
        </CardContent>
      </Card>
    </TiltCard>
  )
  return (
    <TiltCard intensity={4}>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Spending by Category</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name"
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                labelLine={false}>
                {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </TiltCard>
  )
}
