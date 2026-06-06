import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { MobileNavSheet } from '@/components/layout/Sidebar'
import { logoutAction } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'

export function Topbar() {
  return (
    <header className="border-b bg-card px-4 h-14 flex items-center justify-between gap-2 shrink-0">
      <MobileNavSheet />
      <div className="flex items-center gap-1 ml-auto">
        <ThemeToggle />
        <form action={logoutAction}>
          <Button variant="ghost" size="sm" type="submit" className="min-h-[44px]">
            <LogOut className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Logout</span>
          </Button>
        </form>
      </div>
    </header>
  )
}
