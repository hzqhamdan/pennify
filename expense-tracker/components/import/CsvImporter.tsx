'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { bulkCreateExpenses } from '@/lib/actions/expenses'
import { toast } from 'sonner'
import { Loader2, Sparkles, Upload } from 'lucide-react'

type ParsedRow = {
  date: string; description: string; amount: number
  category_name?: string; category_id?: string | null; category_icon?: string | null
}

export function CsvImporter() {
  const [rows, setRows] = useState<ParsedRow[]>([])
  const [loading, setLoading] = useState(false)
  const [categorizing, setCategorizing] = useState(false)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    const fd = new FormData(); fd.append('file', file)
    const res = await fetch('/api/import/csv', { method: 'POST', body: fd })
    const { rows: parsed } = await res.json()
    setRows(parsed)
    setLoading(false)

    if (parsed.length > 0) {
      setCategorizing(true)
      try {
        const merchants = [...new Set(parsed.map((r: ParsedRow) => r.description).filter(Boolean))]
        const catRes = await fetch('/api/ai/categorize-bulk', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ merchants }),
        })
        const { categories } = await catRes.json()
        setRows(parsed.map((r: ParsedRow) => {
          const cat = categories[r.description]
          return cat ? { ...r, category_name: cat.category_name, category_id: cat.category_id, category_icon: cat.category_icon } : r
        }))
      } catch { /* silent */ }
      finally { setCategorizing(false) }
    }
  }

  async function handleImport() {
    setLoading(true)
    await bulkCreateExpenses(rows.map(r => ({
      amount: r.amount, description: r.description, merchant: r.description,
      date: r.date, category_id: r.category_id ?? null, currency: 'MYR',
      source: 'csv' as const, receipt_url: null, is_recurring: false,
      recurrence_rule: null, recurrence_parent_id: null,
    })))
    toast.success(`Imported ${rows.length} transactions`)
    setRows([])
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center gap-2 cursor-pointer border-2 border-dashed rounded-lg p-6 hover:border-primary transition-colors text-sm text-muted-foreground text-center">
        <Upload className="h-8 w-8" />
        <span>Upload CSV bank statement</span>
        <span className="text-xs">Click to browse</span>
        <input type="file" accept=".csv" className="hidden" onChange={handleFile} disabled={loading} />
      </label>

      {(loading || categorizing) && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          {loading ? 'Parsing CSV...' : <span className="flex items-center gap-1"><Sparkles className="h-4 w-4" />Auto-categorizing {rows.length} transactions...</span>}
        </div>
      )}

      {rows.length > 0 && !categorizing && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{rows.length} transactions — AI categories assigned</p>
          <div className="border rounded-md overflow-auto max-h-64">
            <table className="w-full text-sm min-w-[360px]">
              <thead className="bg-muted sticky top-0">
                <tr>
                  <th className="p-2 text-left text-xs">Date</th>
                  <th className="p-2 text-left text-xs">Description</th>
                  <th className="p-2 text-left text-xs">Category</th>
                  <th className="p-2 text-right text-xs">Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 30).map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="p-2 whitespace-nowrap text-xs">{r.date}</td>
                    <td className="p-2 max-w-[140px] truncate text-xs">{r.description}</td>
                    <td className="p-2 whitespace-nowrap text-xs">
                      {r.category_name
                        ? <span className="text-primary font-medium">{r.category_icon} {r.category_name}</span>
                        : <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="p-2 text-right font-medium text-xs">RM {r.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button onClick={handleImport} disabled={loading} className="w-full min-h-[44px]">
            {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Importing...</> : `Import ${rows.length} transactions`}
          </Button>
        </div>
      )}
    </div>
  )
}
