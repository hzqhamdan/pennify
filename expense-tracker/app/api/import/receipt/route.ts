import { NextRequest, NextResponse } from 'next/server'
import { parseReceiptImage } from '@/lib/parsers/receipt'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
  const buffer = Buffer.from(await file.arrayBuffer())
  const base64 = buffer.toString('base64')
  const data = await parseReceiptImage(base64, file.type)
  return NextResponse.json(data)
}
