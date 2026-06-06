'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Expense } from '@/types'

export async function getExpenses(from?: string, to?: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  let query = supabase
    .from('expenses')
    .select('*, category:categories(*)')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })

  if (from) query = query.gte('date', from)
  if (to) query = query.lte('date', to)

  const { data, error } = await query
  if (error) throw error
  return data as (Expense & { category: any })[]
}

export async function createExpense(payload: Omit<Expense, 'id' | 'user_id' | 'created_at'>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('expenses').insert({ ...payload, user_id: user.id })
  if (error) throw error
  revalidatePath('/expenses')
  revalidatePath('/dashboard')
}

export async function updateExpense(id: string, payload: Partial<Expense>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('expenses')
    .update(payload).eq('id', id).eq('user_id', user.id)
  if (error) throw error
  revalidatePath('/expenses')
  revalidatePath('/dashboard')
}

export async function deleteExpense(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('expenses')
    .delete().eq('id', id).eq('user_id', user.id)
  if (error) throw error
  revalidatePath('/expenses')
  revalidatePath('/dashboard')
}

export async function bulkCreateExpenses(expenses: Omit<Expense, 'id' | 'user_id' | 'created_at'>[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const rows = expenses.map(e => ({ ...e, user_id: user.id }))
  const { error } = await supabase.from('expenses').insert(rows)
  if (error) throw error
  revalidatePath('/expenses')
  revalidatePath('/dashboard')
}
