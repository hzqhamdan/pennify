import { ExpenseForm } from '@/components/expenses/ExpenseForm'
import { getCategories } from '@/lib/actions/categories'

export default async function NewExpensePage() {
  const categories = await getCategories()
  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold">Add Expense</h1>
      <ExpenseForm categories={categories} />
    </div>
  )
}
