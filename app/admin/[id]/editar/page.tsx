// app/admin/[id]/editar/page.tsx
import Link from 'next/link'
import { notFound } from 'next/navigation'
import AdminHeader from '@/components/AdminHeader'
import PlantForm from '@/components/PlantForm'
import { requireUser } from '@/lib/auth'
import type { Plant, PlantCategory } from '@/lib/types'

export const metadata = { title: 'Editar planta | Admin', robots: { index: false } }

export default async function EditPlantPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireUser()
  const [{ data, error }, { data: categoryData }] = await Promise.all([
    supabase.from('plants').select('*').eq('id', params.id).maybeSingle(),
    supabase
      .from('categories')
      .select('slug,label,sort_order')
      .order('sort_order', { ascending: true })
      .order('label', { ascending: true }),
  ])
  if (error || !data) notFound()

  const categories = (categoryData ?? []) as PlantCategory[]

  return (
    <>
      <AdminHeader />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 font-display text-2xl text-brand-dark">Editar planta</h1>
        {categories.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-brand-wood/40">
            <p className="font-display text-xl text-brand-dark">No hay categorías disponibles</p>
            <p className="mt-1 text-sm text-brand-dark/70">
              Crea una categoría para poder guardar los cambios de esta planta.
            </p>
            <Link href="/admin/categorias" className="btn-primary mt-4">Ir a categorías</Link>
          </div>
        ) : (
          <PlantForm plant={data as Plant} categories={categories} />
        )}
      </main>
    </>
  )
}
