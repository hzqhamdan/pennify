'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { navItems } from './nav-config'

export function BottomNav() {
  const pathname = usePathname()
  const items = navItems.filter(n => n.bottomNav)

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-card">
      <div className="flex items-stretch h-16">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href} className={cn(
              'flex-1 flex flex-col items-center justify-center gap-1 transition-colors min-h-[44px]',
              active ? 'text-primary' : 'text-muted-foreground'
            )}>
              <Icon className={cn('h-5 w-5', active && 'scale-110')} />
              <span className="text-[10px] font-medium leading-none">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
