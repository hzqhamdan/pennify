import { Button } from '@/components/ui/button'
import { deleteExpense } from '@/lib/actions/expenses'
import { Trash2 } from 'lucide-react'

export function DeleteExpenseButton({ id }: { id: string }) {
  const deleteWithId = deleteExpense.bind(null, id)
  return (
    <form action={deleteWithId}>
      <Button variant="ghost" size="icon" type="submit"
        className="text-destructive hover:text-destructive min-h-[44px] min-w-[44px]">
        <Trash2 className="h-4 w-4" />
      </Button>
    </form>
  )
}
