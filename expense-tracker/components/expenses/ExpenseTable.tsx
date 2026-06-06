'use client'
import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { CategoryBadge } from '@/components/shared/CategoryBadge'
import { formatCurrency, formatDate } from '@/lib/utils'
import { DeleteExpenseButton } from '@/components/expenses/DeleteExpenseButton'
import type { Expense, Category } from '@/types'

type Props = { expenses: (Expense & { category?: Category })[] }

export function ExpenseTable({ expenses }: Props) {
  const [search, setSearch] = useState('')
  const filtered = expenses.filter(e =>
    (e.description ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (e.merchant ?? '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <Input placeholder="Search expenses..." value={search}
        onChange={e => setSearch(e.target.value)} className="w-full md:max-w-sm" />

      {/* Mobile: card list */}
      <div className="md:hidden space-y-2">
        {filtered.length === 0 && <p className="text-center py-10 text-muted-foreground text-sm">No expenses found</p>}
        {filtered.map(expense => (
          <Card key={expense.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold truncate">{expense.merchant ?? expense.description ?? '—'}</span>
                    <CategoryBadge category={expense.category} />
                  </div>
                  {expense.description && expense.merchant && (
                    <p className="text-sm text-muted-foreground mt-0.5 truncate">{expense.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(expense.date)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="font-bold">{formatCurrency(expense.amount)}</span>
                  <DeleteExpenseButton id={expense.id} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Desktop/Tablet: table */}
      <div className="hidden md:block rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Merchant</TableHead>
              <TableHead className="hidden lg:table-cell">Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="hidden lg:table-cell">Source</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(expense => (
              <TableRow key={expense.id}>
                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDate(expense.date)}</TableCell>
                <TableCell className="font-medium">{expense.merchant ?? '—'}</TableCell>
                <TableCell className="hidden lg:table-cell text-muted-foreground">{expense.description ?? '—'}</TableCell>
                <TableCell><CategoryBadge category={expense.category} /></TableCell>
                <TableCell className="hidden lg:table-cell">
                  <span className="text-xs bg-muted px-2 py-0.5 rounded">{expense.source}</span>
                </TableCell>
                <TableCell className="text-right font-semibold whitespace-nowrap">{formatCurrency(expense.amount)}</TableCell>
                <TableCell>
                  <DeleteExpenseButton id={expense.id} />
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No expenses found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
