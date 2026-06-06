import { NextRequest, NextResponse } from 'next/server'
import { parseCsvText } from '@/lib/parsers/csv'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
  const text = await file.text()
  const rows = parseCsvText(text)
  return NextResponse.json({ rows })
}
