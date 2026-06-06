import type { Category } from '@/types'

export function CategoryBadge({ category }: { category?: Category | null }) {
  if (!category) return <span className="text-muted-foreground text-sm">—</span>
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ backgroundColor: (category.color ?? '#6b7280') + '20', color: category.color ?? '#6b7280' }}>
      {category.icon} {category.name}
    </span>
  )
}
