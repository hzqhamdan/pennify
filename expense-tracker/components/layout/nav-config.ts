import { LayoutDashboard, Receipt, Upload, Target, BarChart2, Settings } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type NavItem = {
  href: string
  label: string
  icon: LucideIcon
  bottomNav?: boolean
}

export const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, bottomNav: true },
  { href: '/expenses', label: 'Expenses', icon: Receipt, bottomNav: true },
  { href: '/import', label: 'Import', icon: Upload, bottomNav: true },
  { href: '/budgets', label: 'Budgets', icon: Target, bottomNav: true },
  { href: '/reports', label: 'Reports', icon: BarChart2, bottomNav: true },
  { href: '/settings', label: 'Settings', icon: Settings },
]
