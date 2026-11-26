// app/admin/categorias/page.tsx
import AdminHeader from '@/components/AdminHeader'
import CategoryManager from '@/components/CategoryManager'
import { requireUser } from '@/lib/auth'
import type { PlantCategory } from '@/lib/types'

export const metadata = { title: 'Categorías | Admin', robots: { index: false } }

export default async function CategoriesPage() {
  const { supabase } = await requireUser()
  const [{ data: categoryData, error }, { data: plantData }] = await Promise.all([
    supabase
      .from('categories')
      .select('slug,label,sort_order')
      .order('sort_order', { ascending: true })
      .order('label', { ascending: true }),
    supabase.from('plants').select('category'),
  ])

  const categories = (categoryData ?? []) as PlantCategory[]

  // Conteo de plantas por categoría (para avisar antes de borrar).
  const usage: Record<string, number> = {}
  for (const row of (plantData ?? []) as { category: string }[]) {
    usage[row.category] = (usage[row.category] ?? 0) + 1
  }

  return (
    <>
      <AdminHeader />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-6 font-display text-2xl text-brand-dark">Categorías ({categories.length})</h1>

        {error && (
          <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
            No se pudieron cargar las categorías. ¿Ejecutaste la migración 005_categories.sql?
          </p>
        )}

        <CategoryManager categories={categories} usage={usage} />
      </main>
    </>
  )
}
