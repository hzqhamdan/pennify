'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { createExpense } from '@/lib/actions/expenses'
import { toast } from 'sonner'
import { Loader2, ScanLine } from 'lucide-react'

export function ReceiptScanner({ categories }: { categories: { id: string; name: string }[] }) {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [saving, setSaving] = useState(false)

  async function handleScan(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setScanning(true)
    const fd = new FormData(); fd.append('file', file)
    const res = await fetch('/api/import/receipt', { method: 'POST', body: fd })
    const data = await res.json()
    setResult(data)
    setScanning(false)
  }

  async function handleSave() {
    if (!result) return
    setSaving(true)
    const cat = categories.find(c => c.name === result.category)
    await createExpense({
      amount: result.amount, merchant: result.merchant,
      description: result.description, date: result.date,
      category_id: cat?.id ?? null, currency: 'MYR', source: 'receipt',
      receipt_url: null, is_recurring: false, recurrence_rule: null, recurrence_parent_id: null,
    })
    toast.success('Receipt saved!')
    setResult(null)
    setSaving(false)
  }

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center gap-2 cursor-pointer border-2 border-dashed rounded-lg p-6 hover:border-primary transition-colors text-sm text-muted-foreground text-center">
        <ScanLine className="h-8 w-8" />
        <span>Scan receipt with AI</span>
        <span className="text-xs">JPG, PNG — camera supported on mobile</span>
        <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleScan} />
      </label>

      {scanning && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />Scanning with AI...
        </div>
      )}

      {result && !scanning && (
        <div className="border rounded-lg p-4 space-y-3">
          <p className="font-semibold text-sm">Extracted</p>
          <div className="grid grid-cols-2 gap-y-1 text-sm">
            <span className="text-muted-foreground">Merchant</span><span>{result.merchant}</span>
            <span className="text-muted-foreground">Amount</span><span>RM {result.amount}</span>
            <span className="text-muted-foreground">Date</span><span>{result.date}</span>
            <span className="text-muted-foreground">Category</span><span>{result.category}</span>
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full min-h-[44px]">
            {saving ? 'Saving...' : 'Save Expense'}
          </Button>
        </div>
      )}
    </div>
  )
}
