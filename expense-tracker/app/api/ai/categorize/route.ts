import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { categorizeMerchant } from '@/lib/ai/categorize'
import { getCategories } from '@/lib/actions/categories'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const merchant = req.nextUrl.searchParams.get('merchant') ?? ''
  if (merchant.trim().length < 2) return NextResponse.json({ suggestion: null })

  const categories = await getCategories()
  const suggestion = await categorizeMerchant(merchant, categories.map(c => c.name), supabase)
  if (!suggestion) return NextResponse.json({ suggestion: null })

  const matched = categories.find(c => c.name === suggestion.category_name)
  return NextResponse.json({
    suggestion: {
      ...suggestion,
      category_id: matched?.id ?? null,
      category_icon: matched?.icon ?? null,
      category_color: matched?.color ?? null,
    }
  })
}
