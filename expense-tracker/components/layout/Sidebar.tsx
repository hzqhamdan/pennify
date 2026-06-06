'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Menu } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { navItems } from './nav-config'

function NavLink({ href, label, icon: Icon, collapsed, onClick }: {
  href: string; label: string; icon: any; collapsed?: boolean; onClick?: () => void
}) {
  const pathname = usePathname()
  const active = pathname === href

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href={href} className={cn(
            'flex items-center justify-center h-11 w-11 rounded-md transition-colors mx-auto',
            active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          )}>
            <Icon className="h-5 w-5" />
            <span className="sr-only">{label}</span>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <Link href={href} onClick={onClick} className={cn(
      'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors min-h-[44px]',
      active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
    )}>
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  )
}

export function Sidebar() {
  return (
    <TooltipProvider delayDuration={0}>
      {/* Desktop: full sidebar */}
      <aside className="hidden lg:flex flex-col w-56 border-r bg-card h-screen sticky top-0 shrink-0">
        <div className="p-4 border-b h-14 flex items-center">
          <span className="font-bold text-lg tracking-tight">💸 SpendWise</span>
        </div>
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {navItems.map(item => <NavLink key={item.href} {...item} />)}
        </nav>
      </aside>

      {/* Tablet: icon-rail */}
      <aside className="hidden md:flex lg:hidden flex-col w-14 border-r bg-card h-screen sticky top-0 shrink-0">
        <div className="h-14 flex items-center justify-center border-b">
          <span className="text-xl">💸</span>
        </div>
        <nav className="flex-1 py-2 space-y-0.5 overflow-y-auto">
          {navItems.map(item => <NavLink key={item.href} {...item} collapsed />)}
        </nav>
      </aside>
    </TooltipProvider>
  )
}

export function MobileNavSheet() {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden min-h-[44px] min-w-[44px]">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Open menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <div className="p-4 border-b h-14 flex items-center">
          <span className="font-bold text-lg">💸 SpendWise</span>
        </div>
        <nav className="p-2 space-y-0.5">
          {navItems.map(item => <NavLink key={item.href} {...item} onClick={() => setOpen(false)} />)}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
