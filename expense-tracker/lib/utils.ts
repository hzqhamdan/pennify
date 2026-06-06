import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'MYR') {
  return new Intl.NumberFormat('ms-MY', { style: 'currency', currency }).format(amount)
}

export function formatDate(dateStr: string) {
  return format(new Date(dateStr), 'dd MMM yyyy')
}
