'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createExpense } from '@/lib/actions/expenses'
import { Loader2, Sparkles } from 'lucide-react'
import type { Category } from '@/types'

type Props = { categories: Category[] }

export function ExpenseForm({ categories }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [merchant, setMerchant] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('')
  const [suggestion, setSuggestion] = useState<any>(null)
  const [suggesting, setSuggesting] = useState(false)
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (merchant.trim().length < 2) { setSuggestion(null); return }
    debounceRef.current = setTimeout(async () => {
      setSuggesting(true)
      try {
        const res = await fetch(`/api/ai/categorize?merchant=${encodeURIComponent(merchant)}`)
        const data = await res.json()
        setSuggestion(data.suggestion)
      } catch { setSuggestion(null) }
      finally { setSuggesting(false) }
    }, 400)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [merchant])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const fd = new FormData(e.currentTarget)
    await createExpense({
      amount: parseFloat(fd.get('amount') as string),
      description: fd.get('description') as string || null,
      merchant: merchant || null,
      date: fd.get('date') as string,
      category_id: selectedCategoryId || null,
      currency: 'MYR',
      source: 'manual',
      receipt_url: null,
      is_recurring: false,
      recurrence_rule: null,
      recurrence_parent_id: null,
    })
    router.push('/expenses')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (MYR)</Label>
          <Input id="amount" name="amount" type="number" step="0.01" min="0"
            inputMode="decimal" required className="min-h-[44px]" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input id="date" name="date" type="date"
            defaultValue={new Date().toISOString().split('T')[0]} required className="min-h-[44px]" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="merchant">Merchant</Label>
        <div className="relative">
          <Input id="merchant" value={merchant} onChange={e => setMerchant(e.target.value)}
            placeholder="e.g. Grab, Mydin, Guardian" className="min-h-[44px]" />
          {suggesting && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          )}
        </div>
        {suggestion && !suggesting && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> AI suggests:
            </span>
            <button type="button"
              onClick={() => suggestion.category_id && setSelectedCategoryId(suggestion.category_id)}
              className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-colors min-h-[32px]">
              {suggestion.category_icon} {suggestion.category_name}
              <span className="ml-1 underline underline-offset-2">Apply</span>
            </button>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input id="description" name="description" placeholder="What was this for?" className="min-h-[44px]" />
      </div>

      <div className="space-y-2">
        <Label>Category</Label>
        <Select name="category_id" value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
          <SelectTrigger className="min-h-[44px]">
            <SelectValue placeholder="Select category or apply AI suggestion" />
          </SelectTrigger>
          <SelectContent>
            {categories.map(c => (
              <SelectItem key={c.id} value={c.id} className="min-h-[44px]">
                {c.icon} {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" disabled={loading} className="w-full sm:w-auto min-h-[44px]">
        {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</> : 'Add Expense'}
      </Button>
    </form>
  )
}
