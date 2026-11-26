// components/CategoryManager.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import Spinner from '@/components/Spinner'
import { createCategory, deleteCategory, updateCategory } from '@/lib/actions/categories'
import type { PlantCategory } from '@/lib/types'
import { categorySchema, type CategoryInput } from '@/lib/validation'

/** Un input numérico vacío se envía como null (al crear = al final; al editar = sin cambios). */
function parseOptionalNumber(value: unknown): number | null {
  if (value === '' || value === null || value === undefined) return null
  const n = Number(value)
  return Number.isNaN(n) ? null : n
}

export default function CategoryManager({
  categories,
  usage,
}: {
  categories: PlantCategory[]
  /** Plantas por slug, para avisar antes de borrar una categoría en uso. */
  usage: Record<string, number>
}) {
  const router = useRouter()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<PlantCategory | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<PlantCategory | null>(null)
  const [deletePending, setDeletePending] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { label: '', sort_order: null },
  })

  function startCreate() {
    setEditing(null)
    setServerError(null)
    reset({ label: '', sort_order: null })
    setFormOpen(true)
  }

  function startEdit(category: PlantCategory) {
    setEditing(category)
    setServerError(null)
    reset({ label: category.label, sort_order: category.sort_order })
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
    setServerError(null)
    reset({ label: '', sort_order: null })
  }

  async function onSubmit(values: CategoryInput) {
    setServerError(null)
    const res = editing
      ? await updateCategory(editing.slug, values)
      : await createCategory(values)
    if (!res.ok) {
      setServerError(res.error)
      return
    }
    closeForm()
    router.refresh()
  }

  function openDelete(category: PlantCategory) {
    setDeleteTarget(category)
    setDeleteError(null)
  }

  async function confirmDelete() {
    if (!deleteTarget || deletePending) return
    setDeletePending(true)
    setDeleteError(null)
    const res = await deleteCategory(deleteTarget.slug)
    setDeletePending(false)
    if (!res.ok) {
      setDeleteError(res.error)
      return
    }
    setDeleteTarget(null)
    router.refresh()
  }

  const deleteUsage = deleteTarget ? usage[deleteTarget.slug] ?? 0 : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-brand-dark/70">
          Las categorías se muestran en los filtros del catálogo y en el formulario de plantas.
          El identificador (slug) se genera automáticamente y no cambia al renombrar.
        </p>
        <button type="button" onClick={startCreate} className="btn-primary">
          <Plus className="h-4 w-4" aria-hidden="true" /> Nueva categoría
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-wood/40"
          noValidate
        >
          <h2 className="font-display text-xl text-brand-dark">
            {editing ? `Editar «${editing.label}»` : 'Nueva categoría'}
          </h2>

          <div>
            <label htmlFor="category-label" className="mb-1 block text-sm font-medium">Nombre</label>
            <input
              id="category-label"
              type="text"
              className="input"
              placeholder="Ej.: Suculentas"
              aria-invalid={!!errors.label}
              {...register('label')}
            />
            {errors.label && <p role="alert" className="mt-1 text-sm text-red-700">{errors.label.message}</p>}
          </div>

          <div>
            <label htmlFor="category-order" className="mb-1 block text-sm font-medium">Orden (opcional)</label>
            <input
              id="category-order"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              className="input"
              placeholder={editing ? String(editing.sort_order) : 'Al final'}
              aria-invalid={!!errors.sort_order}
              aria-describedby="category-order-ayuda"
              {...register('sort_order', { setValueAs: parseOptionalNumber })}
            />
            <p id="category-order-ayuda" className="mt-1 text-xs text-brand-dark/70">
              Número menor = aparece antes en los filtros. Déjalo vacío para usar el último lugar.
            </p>
            {errors.sort_order && <p role="alert" className="mt-1 text-sm text-red-700">{errors.sort_order.message}</p>}
          </div>

          {serverError && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{serverError}</p>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={closeForm} disabled={isSubmitting} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting && <Spinner />}
              {isSubmitting ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear categoría'}
            </button>
          </div>
        </form>
      )}

      {categories.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center ring-1 ring-brand-wood/40">
          Aún no hay categorías. Crea la primera para poder agregar plantas. 🌱
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-brand-wood/40">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-brand-cream text-xs uppercase tracking-wide text-brand-brown">
              <tr>
                <th scope="col" className="px-4 py-3">Nombre</th>
                <th scope="col" className="px-4 py-3">Identificador</th>
                <th scope="col" className="px-4 py-3">Orden</th>
                <th scope="col" className="px-4 py-3">Plantas</th>
                <th scope="col" className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-wood/30">
              {categories.map((category) => (
                <tr key={category.slug}>
                  <td className="px-4 py-3 font-medium">{category.label}</td>
                  <td className="px-4 py-3 font-mono text-xs text-brand-dark/70">{category.slug}</td>
                  <td className="px-4 py-3">{category.sort_order}</td>
                  <td className="px-4 py-3">{usage[category.slug] ?? 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(category)}
                        aria-label={`Editar ${category.label}`}
                        className="btn-secondary px-3"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDelete(category)}
                        aria-label={`Eliminar ${category.label}`}
                        className="btn-secondary px-3"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`del-cat-${deleteTarget.slug}`}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 id={`del-cat-${deleteTarget.slug}`} className="font-display text-xl text-brand-dark">
              ¿Eliminar categoría?
            </h2>
            <p className="mt-2 text-sm text-brand-dark/80">
              Se eliminará «{deleteTarget.label}». Esta acción no se puede deshacer.
            </p>
            {deleteUsage > 0 && (
              <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                {deleteUsage === 1
                  ? '1 planta usa esta categoría.'
                  : `${deleteUsage} plantas usan esta categoría.`}{' '}
                Reasígnalas antes de eliminarla.
              </p>
            )}
            {deleteError && (
              <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{deleteError}</p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deletePending}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button type="button" onClick={confirmDelete} disabled={deletePending} className="btn-danger">
                {deletePending && <Spinner />} Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
