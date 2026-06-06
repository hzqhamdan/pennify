import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { categorizeMerchantsBatch } from '@/lib/ai/categorize'
import { getCategories } from '@/lib/actions/categories'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { merchants } = await req.json() as { merchants: string[] }
  if (!merchants?.length) return NextResponse.json({ categories: {} })

  const categories = await getCategories()
  const categoryMap = await categorizeMerchantsBatch(merchants, categories.map(c => c.name), supabase)

  const enriched: Record<string, any> = {}
  for (const [merchant, categoryName] of Object.entries(categoryMap)) {
    const matched = categories.find(c => c.name === categoryName)
    enriched[merchant] = {
      category_name: categoryName,
      category_id: matched?.id ?? null,
      category_icon: matched?.icon ?? null,
      category_color: matched?.color ?? null,
    }
  }

  return NextResponse.json({ categories: enriched })
}
