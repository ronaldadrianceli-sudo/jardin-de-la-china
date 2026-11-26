// components/CategoryFilter.tsx
'use client'

import type { Category, PlantCategory } from '@/lib/types'

export default function CategoryFilter({
  categories,
  active,
  onChange,
}: {
  categories: PlantCategory[]
  active?: Category
  onChange: (category?: Category) => void
}) {
  const items: { value?: Category; label: string }[] = [
    { value: undefined, label: 'Todas' },
    ...categories.map((category) => ({ value: category.slug, label: category.label })),
  ]

  return (
    <nav aria-label="Filtrar por categoría">
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => {
          const isActive = active === item.value
          return (
            <li key={item.value ?? 'todas'}>
              <button
                type="button"
                onClick={() => onChange(item.value)}
                aria-pressed={isActive}
                className={`inline-flex rounded-full px-4 py-2 text-sm font-medium transition focus-ring ${
                  isActive
                    ? 'bg-brand-olive text-brand-cream shadow-sm'
                    : 'bg-white/70 text-brand-ink ring-1 ring-brand-olive/15 hover:bg-white hover:ring-brand-olive/30'
                }`}
              >
                {item.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
