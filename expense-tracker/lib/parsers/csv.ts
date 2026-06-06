import Papa from 'papaparse'

export type ParsedRow = {
  date: string
  description: string
  amount: number
}

export function parseCsvText(text: string): ParsedRow[] {
  const result = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true })

  return result.data.map(row => {
    const date = row['Date'] ?? row['Transaction Date'] ?? row['date'] ?? row['DATE'] ?? ''
    const description = row['Description'] ?? row['Narration'] ?? row['description'] ?? row['DESCRIPTION'] ?? row['Details'] ?? ''
    const rawAmount = row['Amount'] ?? row['Debit'] ?? row['amount'] ?? row['AMOUNT'] ?? row['Withdrawal'] ?? '0'
    const amount = Math.abs(parseFloat(rawAmount.toString().replace(/[^0-9.-]/g, '')))
    return { date, description, amount }
  }).filter(r => r.date && r.amount > 0)
}
