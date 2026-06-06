import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_CATEGORIES = [
  'Food & Dining', 'Transport', 'Shopping', 'Entertainment',
  'Bills & Utilities', 'Health', 'Travel', 'Education', 'Others'
]

function normalizeMerchant(merchant: string): string {
  return merchant.toLowerCase().trim().replace(/\s+/g, ' ')
}

export type CategorySuggestion = {
  category_name: string
  confidence: 'high' | 'medium' | 'low'
  from_cache: boolean
}

export async function categorizeMerchant(
  merchant: string,
  userCategories: string[] = [],
  supabase: any
): Promise<CategorySuggestion | null> {
  if (!merchant || merchant.trim().length < 2) return null

  const normalized = normalizeMerchant(merchant)
  const allCategories = [...new Set([...SYSTEM_CATEGORIES, ...userCategories])]

  // 1. Check cache
  const { data: cached } = await supabase
    .from('merchant_category_cache')
    .select('category_name, confidence')
    .eq('merchant_normalized', normalized)
    .single()

  if (cached) {
    // bump hit_count async
    supabase.from('merchant_category_cache')
      .update({ hit_count: (cached.hit_count ?? 1) + 1, updated_at: new Date().toISOString() })
      .eq('merchant_normalized', normalized)
      .then(() => {})
    return { ...cached, from_cache: true }
  }

  // 2. Cache miss — call Claude
  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 100,
      messages: [{
        role: 'user',
        content: `Categorize this merchant for personal expense tracking in Malaysia.

Merchant: "${merchant}"
Categories: ${allCategories.join(', ')}

Rules:
- Grab/inDrive/AirAsia Ride = Transport
- GrabFood/Foodpanda/Shopee Food = Food & Dining
- Shopee/Lazada/Zalora = Shopping
- Netflix/Spotify/Disney+ = Entertainment
- TNB/Unifi/Maxis/Celcom/Digi = Bills & Utilities
- Guardian/Watson = Health
- Unknown = Others

Respond ONLY with JSON, no markdown:
{"category": "exact category name", "confidence": "high|medium|low"}`
      }]
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const parsed = JSON.parse(text.trim())
    const category_name = allCategories.includes(parsed.category) ? parsed.category : 'Others'
    const confidence = parsed.confidence ?? 'medium'

    await supabase.from('merchant_category_cache').upsert({
      merchant_normalized: normalized,
      category_name,
      confidence,
      hit_count: 1,
      updated_at: new Date().toISOString()
    }, { onConflict: 'merchant_normalized' })

    return { category_name, confidence, from_cache: false }
  } catch (err) {
    console.error('Claude categorize error:', err)
    return null
  }
}

export async function categorizeMerchantsBatch(
  merchants: string[],
  userCategories: string[] = [],
  supabase: any
): Promise<Record<string, string>> {
  if (merchants.length === 0) return {}

  const allCategories = [...new Set([...SYSTEM_CATEGORIES, ...userCategories])]
  const normalized = merchants.map(normalizeMerchant)

  // Check cache for all
  const { data: cached } = await supabase
    .from('merchant_category_cache')
    .select('merchant_normalized, category_name')
    .in('merchant_normalized', normalized)

  const result: Record<string, string> = {}
  const cacheMap = new Map<string, string>((cached ?? []).map((c: any) => [c.merchant_normalized, c.category_name] as [string, string]))

  const uncached: string[] = []
  merchants.forEach(m => {
    const norm = normalizeMerchant(m)
    if (cacheMap.has(norm)) result[m] = cacheMap.get(norm)!
    else uncached.push(m)
  })

  if (uncached.length === 0) return result

  try {
    const list = uncached.map((m, i) => `${i + 1}. "${m}"`).join('\n')
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: `Categorize each merchant for personal expense tracking in Malaysia.

Merchants:
${list}

Categories: ${allCategories.join(', ')}

Respond ONLY with JSON object mapping merchant name to category. No markdown:
{"merchant": "category"}`
      }]
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : '{}'
    const parsed: Record<string, string> = JSON.parse(text.trim())

    const inserts: any[] = []
    for (const m of uncached) {
      const category = allCategories.includes(parsed[m]) ? parsed[m] : 'Others'
      result[m] = category
      inserts.push({
        merchant_normalized: normalizeMerchant(m),
        category_name: category,
        confidence: 'medium',
        hit_count: 1,
        updated_at: new Date().toISOString()
      })
    }

    if (inserts.length > 0) {
      await supabase.from('merchant_category_cache')
        .upsert(inserts, { onConflict: 'merchant_normalized' })
    }
  } catch (err) {
    console.error('Batch categorize error:', err)
    uncached.forEach(m => { result[m] = 'Others' })
  }

  return result
}
