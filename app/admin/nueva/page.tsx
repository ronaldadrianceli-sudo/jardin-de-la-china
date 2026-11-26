// app/admin/nueva/page.tsx
import Link from 'next/link'
import AdminHeader from '@/components/AdminHeader'
import PlantForm from '@/components/PlantForm'
import { requireUser } from '@/lib/auth'
import type { PlantCategory } from '@/lib/types'

export const metadata = { title: 'Nueva planta | Admin', robots: { index: false } }

export default async function NewPlantPage() {
  const { supabase } = await requireUser()
  const { data } = await supabase
    .from('categories')
    .select('slug,label,sort_order')
    .order('sort_order', { ascending: true })
    .order('label', { ascending: true })
  const categories = (data ?? []) as PlantCategory[]

  return (
    <>
      <AdminHeader />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 font-display text-2xl text-brand-dark">Agregar nueva planta</h1>
        {categories.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-brand-wood/40">
            <p className="font-display text-xl text-brand-dark">Primero crea una categoría</p>
            <p className="mt-1 text-sm text-brand-dark/70">
              Cada planta debe pertenecer a una categoría del catálogo.
            </p>
            <Link href="/admin/categorias" className="btn-primary mt-4">Ir a categorías</Link>
          </div>
        ) : (
          <PlantForm categories={categories} />
        )}
      </main>
    </>
  )
}
