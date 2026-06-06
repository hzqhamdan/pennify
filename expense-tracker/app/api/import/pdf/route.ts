import { NextRequest, NextResponse } from 'next/server'
import { parsePdfBuffer, extractTransactionsFromText } from '@/lib/parsers/pdf'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
  const buffer = Buffer.from(await file.arrayBuffer())
  const text = await parsePdfBuffer(buffer)
  const rows = extractTransactionsFromText(text)
  return NextResponse.json({ rows })
}
