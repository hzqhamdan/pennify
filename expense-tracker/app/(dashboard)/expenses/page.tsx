import { getExpenses } from '@/lib/actions/expenses'
import { ExpenseTable } from '@/components/expenses/ExpenseTable'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default async function ExpensesPage() {
  const expenses = await getExpenses()
  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold">Expenses</h1>
        <Button asChild className="hidden md:flex min-h-[44px]">
          <Link href="/expenses/new"><Plus className="h-4 w-4 mr-2" />Add Expense</Link>
        </Button>
      </div>
      <ExpenseTable expenses={expenses} />
      {/* Mobile FAB */}
      <Link href="/expenses/new"
        className="md:hidden fixed bottom-20 right-4 z-40 flex items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors">
        <Plus className="h-6 w-6" />
        <span className="sr-only">Add expense</span>
      </Link>
    </div>
  )
}
