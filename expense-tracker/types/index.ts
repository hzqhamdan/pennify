export type Category = {
  id: string
  user_id: string
  name: string
  icon: string | null
  color: string | null
  budget_limit: number | null
  is_system: boolean
  created_at: string
}

export type Expense = {
  id: string
  user_id: string
  category_id: string | null
  amount: number
  currency: string
  description: string | null
  merchant: string | null
  date: string
  source: 'manual' | 'csv' | 'pdf' | 'receipt'
  receipt_url: string | null
  is_recurring: boolean
  recurrence_rule: string | null
  recurrence_parent_id: string | null
  created_at: string
  category?: Category
}

export type BudgetAlert = {
  id: string
  user_id: string
  category_id: string
  month: number
  year: number
  threshold_pct: number
  alerted_at: string | null
  created_at: string
}

export type DateRange = {
  from: Date
  to: Date
}
