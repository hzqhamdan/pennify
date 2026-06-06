import { getBudgetStatus } from '@/lib/actions/budgets'
import { getCategories } from '@/lib/actions/categories'
import { BudgetCard } from '@/components/budgets/BudgetCard'

export default async function BudgetsPage() {
  const now = new Date()
  const [budgets, categories] = await Promise.all([
    getBudgetStatus(now.getMonth() + 1, now.getFullYear()),
    getCategories()
  ])

  const budgetIds = new Set(budgets.map((b: any) => b.id))
  const withoutBudget = categories.filter(c => !budgetIds.has(c.id))

  return (
    <div className="space-y-4 md:space-y-6">
      <h1 className="text-xl md:text-2xl font-bold">Budgets</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {budgets.map((b: any) => <BudgetCard key={b.id} {...b} />)}
        {withoutBudget.map(c => (
          <BudgetCard key={c.id} id={c.id} name={c.name} icon={c.icon}
            color={c.color} budget_limit={null} spent={0} pct={0} />
        ))}
      </div>
    </div>
  )
}
