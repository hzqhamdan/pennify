'use client'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

export function ExportButton({ from, to }: { from?: string; to?: string }) {
  function download(format: 'csv' | 'pdf') {
    const params = new URLSearchParams({ format })
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    window.open(`/api/export?${params}`, '_blank')
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="min-h-[44px]">
          <Download className="h-4 w-4 mr-2" />Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => download('csv')}>Export as CSV</DropdownMenuItem>
        <DropdownMenuItem onClick={() => download('pdf')}>Export as PDF</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
