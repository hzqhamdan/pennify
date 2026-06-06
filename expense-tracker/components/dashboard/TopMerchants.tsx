'use client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TiltCard } from '@/components/shared/TiltCard'
import { formatCurrency } from '@/lib/utils'

type Props = { data: { merchant: string; total: number }[] }

export function TopMerchants({ data }: Props) {
  if (data.length === 0) return null
  return (
    <TiltCard intensity={3}>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Top Merchants (This Year)</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={Math.max(200, data.length * 36)}>
            <BarChart data={data} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `RM${v}`} />
              <YAxis type="category" dataKey="merchant" tick={{ fontSize: 11 }} width={110} />
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </TiltCard>
  )
}
