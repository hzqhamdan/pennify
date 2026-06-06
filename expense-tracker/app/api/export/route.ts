import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getExpenses } from '@/lib/actions/expenses'
import { exportToCsv } from '@/lib/export/csv-export'
import { exportToPdf } from '@/lib/export/pdf-export'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const format = searchParams.get('format') ?? 'csv'
  const from = searchParams.get('from') ?? undefined
  const to = searchParams.get('to') ?? undefined

  const expenses = await getExpenses(from, to)

  if (format === 'pdf') {
    const buffer = await exportToPdf(expenses)
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="expenses.pdf"',
      }
    })
  }

  const csv = exportToCsv(expenses)
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="expenses.csv"',
    }
  })
}
