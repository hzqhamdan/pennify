import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export type ReceiptData = {
  merchant: string
  amount: number
  date: string
  category: string
  description: string
}

export async function parseReceiptImage(base64Image: string, mediaType: string): Promise<ReceiptData> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 512,
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: mediaType as any, data: base64Image } },
        {
          type: 'text',
          text: `Extract from this receipt. Respond ONLY with JSON, no markdown:
{"merchant":"store name","amount":0.00,"date":"YYYY-MM-DD","category":"Food & Dining|Transport|Shopping|Entertainment|Bills & Utilities|Health|Travel|Education|Others","description":"brief description"}`
        }
      ]
    }]
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''
  return JSON.parse(text.trim())
}
