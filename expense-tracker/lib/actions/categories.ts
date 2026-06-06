'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Category } from '@/types'

export async function getCategories() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .or(`user_id.eq.${user.id},is_system.eq.true`)
    .order('name')

  if (error) throw error
  return data as Category[]
}

export async function createCategory(payload: Pick<Category, 'name' | 'icon' | 'color' | 'budget_limit'>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { error } = await supabase.from('categories')
    .insert({ ...payload, user_id: user.id, is_system: false })
  if (error) throw error
  revalidatePath('/settings')
}
