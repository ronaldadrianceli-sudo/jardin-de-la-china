// components/Catalog.tsx
// Catálogo interactivo: búsqueda global en tiempo real + filtro por categoría.
// Las plantas se reciben ya cargadas desde el servidor (una sola consulta cacheada).
'use client'

import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import CategoryFilter from '@/components/CategoryFilter'
import PlantCard from '@/components/PlantCard'
import type { Category, Plant, PlantCategory } from '@/lib/types'

/** Minúsculas y sin tildes, para que "jardin" encuentre "Jardín". */
function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export default function Catalog({
  plants,
  categories,
  initialCategory,
}: {
  plants: Plant[]
  categories: PlantCategory[]
  initialCategory?: Category
}) {
  const [category, setCategory] = useState<Category | undefined>(initialCategory)
  const [query, setQuery] = useState('')

  // Etiquetas visibles por slug, tal como vienen de la tabla `categories`.
  const labels = useMemo(
    () => new Map(categories.map((item) => [item.slug, item.label])),
    [categories]
  )

  const filtered = useMemo(() => {
    const terms = normalize(query).split(/\s+/).filter(Boolean)

    return plants.filter((plant) => {
      if (category && plant.category !== category) return false
      if (terms.length === 0) return true

      // nombre_comun (name), nombre_cientifico y categoría (clave + etiqueta visible).
      const haystack = normalize(
        [
          plant.name,
          plant.nombre_cientifico ?? '',
          plant.category,
          labels.get(plant.category) ?? '',
        ].join(' ')
      )

      return terms.every((term) => haystack.includes(term))
    })
  }, [plants, category, query, labels])

  // Mantiene la URL compartible (?categoria=palmas) sin recargar ni perder la búsqueda.
  function handleCategory(next?: Category) {
    setCategory(next)
    const url = new URL(window.location.href)
    if (next) url.searchParams.set('categoria', next)
    else url.searchParams.delete('categoria')
    window.history.replaceState(null, '', url)
  }

  function clearFilters() {
    setQuery('')
    if (category) handleCategory(undefined)
  }

  const hasQuery = query.trim().length > 0
  const noResults = filtered.length === 0 && plants.length > 0
  const categoryCount = category
    ? plants.filter((plant) => plant.category === category).length
    : plants.length

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-olive/60"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre, nombre científico o categoría…"
            aria-label="Buscar plantas por nombre, nombre científico o categoría"
            autoComplete="off"
            spellCheck={false}
            className="input py-3 pl-12 pr-12"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Borrar búsqueda"
              className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-brand-dark/50 transition hover:bg-brand-sand hover:text-brand-ink focus-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <CategoryFilter categories={categories} active={category} onChange={handleCategory} />
          <p className="text-sm text-brand-dark/70" aria-live="polite">
            {filtered.length === categoryCount
              ? `${categoryCount} ${categoryCount === 1 ? 'planta' : 'plantas'}`
              : `${filtered.length} de ${categoryCount} plantas`}
          </p>
        </div>
      </div>

      {plants.length === 0 ? (
        <div className="rounded-[1.75rem] bg-white p-10 text-center shadow-[0_20px_50px_-40px_rgba(37,42,31,0.5)] ring-1 ring-brand-olive/10">
          <p className="text-4xl" aria-hidden="true">🌱</p>
          <p className="mt-3 font-display text-2xl text-brand-ink">Aún no hay plantas en el catálogo</p>
          <p className="mt-1 text-sm text-brand-dark/60">Vuelve pronto, estamos sembrando novedades.</p>
        </div>
      ) : noResults ? (
        <div className="rounded-[1.75rem] bg-white p-10 text-center shadow-[0_20px_50px_-40px_rgba(37,42,31,0.5)] ring-1 ring-brand-olive/10">
          <p className="text-4xl" aria-hidden="true">🔍</p>
          <p className="mt-3 font-display text-2xl text-brand-ink">
            {hasQuery ? `No encontramos plantas para «${query.trim()}»` : 'No hay plantas en esta categoría'}
          </p>
          <p className="mt-1 text-sm text-brand-dark/60">
            Prueba con otro nombre o revisa todas las categorías.
          </p>
          <button type="button" onClick={clearFilters} className="btn-secondary mt-4">
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((plant, index) => (
            <PlantCard
              key={plant.id}
              plant={plant}
              priority={index < 2}
              categoryLabel={labels.get(plant.category)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
