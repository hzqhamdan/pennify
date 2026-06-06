export async function parsePdfBuffer(buffer: Buffer): Promise<string> {
  const pdfParse = await import('pdf-parse')
  const data = await (pdfParse as any)(buffer)
  return data.text
}

export function extractTransactionsFromText(text: string) {
  const lines = text.split('\n').filter(l => l.trim())
  const dateRegex = /\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/
  const amountRegex = /[\d,]+\.\d{2}/

  return lines
    .filter(line => dateRegex.test(line) && amountRegex.test(line))
    .map(line => {
      const dateMatch = line.match(dateRegex)
      const amountMatch = line.match(/[\d,]+\.\d{2}/)
      const date = dateMatch ? dateMatch[0] : ''
      const amount = amountMatch ? parseFloat(amountMatch[0].replace(',', '')) : 0
      const description = line.replace(dateRegex, '').replace(/[\d,]+\.\d{2}/, '').replace(/\s+/g, ' ').trim()
      return { date, description, amount }
    })
    .filter(r => r.date && r.amount > 0)
}
