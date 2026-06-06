'use client'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { TiltCard } from '@/components/shared/TiltCard'
import { setBudgetLimit } from '@/lib/actions/budgets'
import { formatCurrency } from '@/lib/utils'
import { toast } from 'sonner'

type Props = {
  id: string; name: string; icon: string | null; color: string | null
  budget_limit: number | null; spent: number; pct: number
}

export function BudgetCard({ id, name, icon, color, budget_limit, spent, pct }: Props) {
  const [editing, setEditing] = useState(false)
  const [limit, setLimit] = useState(String(budget_limit ?? ''))
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    await setBudgetLimit(id, parseFloat(limit))
    toast.success('Budget updated')
    setEditing(false)
    setSaving(false)
  }

  const over = pct >= 100
  const warn = pct >= 80 && !over

  return (
    <TiltCard intensity={5}>
      <Card className={`h-full ${over ? 'border-destructive' : warn ? 'border-yellow-500' : ''}`}>
        <CardHeader className="pb-2 flex flex-row items-center justify-between p-4">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <span>{icon}</span> {name}
          </CardTitle>
          {warn && <span className="text-xs text-yellow-600 font-semibold">⚠ 80%</span>}
          {over && <span className="text-xs text-destructive font-semibold">🚨 Over</span>}
        </CardHeader>
        <CardContent className="space-y-3 p-4 pt-0">
          <Progress value={Math.min(pct, 100)}
            className={over ? '[&>div]:bg-destructive' : warn ? '[&>div]:bg-yellow-500' : ''} />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Spent: {formatCurrency(spent)}</span>
            <span>{budget_limit ? `Limit: ${formatCurrency(budget_limit)}` : 'No limit'}</span>
          </div>
          {editing ? (
            <div className="flex gap-2">
              <Input value={limit} onChange={e => setLimit(e.target.value)}
                type="number" placeholder="Limit (MYR)" className="h-9 text-sm" />
              <Button size="sm" onClick={handleSave} disabled={saving} className="min-h-[36px]">Save</Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="w-full min-h-[36px]">
              {budget_limit ? 'Edit limit' : 'Set limit'}
            </Button>
          )}
        </CardContent>
      </Card>
    </TiltCard>
  )
}
