'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function setBudgetLimit(categoryId: string, limit: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('categories')
    .update({ budget_limit: limit })
    .eq('id', categoryId)

  if (error) throw error
  revalidatePath('/budgets')
}

export async function getBudgetStatus(month: number, year: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const from = `${year}-${String(month).padStart(2, '0')}-01`
  const to = `${year}-${String(month).padStart(2, '0')}-31`

  const { data: categories } = await supabase.from('categories').select('*')
    .or(`user_id.eq.${user.id},is_system.eq.true`)

  const { data: expenses } = await supabase.from('expenses').select('category_id, amount')
    .eq('user_id', user.id).gte('date', from).lte('date', to)

  return (categories ?? []).map(cat => {
    const spent = (expenses ?? [])
      .filter(e => e.category_id === cat.id)
      .reduce((s: number, e: any) => s + e.amount, 0)
    const pct = cat.budget_limit ? (spent / cat.budget_limit) * 100 : 0
    return { ...cat, spent, pct }
  })
}
