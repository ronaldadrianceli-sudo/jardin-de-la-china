// lib/actions/categories.ts
'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { getAuthed } from '@/lib/auth'
import { slugify } from '@/lib/utils'
import { categorySchema } from '@/lib/validation'
import type { ActionResult } from '@/lib/types'

const NO_SESSION: ActionResult = { ok: false, error: 'Tu sesión expiró. Inicia sesión de nuevo.' }

const slugSchema = z
  .string()
  .trim()
  .max(60)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Categoría inválida.')

/** El catálogo público y las fichas leen las categorías con caché por tag. */
function revalidateCategories() {
  revalidateTag('categories')
  revalidatePath('/')
  revalidatePath('/plantas/[id]', 'page')
  revalidatePath('/admin')
  revalidatePath('/admin/categorias')
}

/** Genera un slug único a partir del nombre visible (máx. 60 caracteres). */
async function uniqueSlug(supabase: SupabaseClient, label: string): Promise<string> {
  const base = (slugify(label) || 'categoria').slice(0, 60)
  const { data } = await supabase.from('categories').select('slug').like('slug', `${base}%`)
  const taken = new Set(((data ?? []) as { slug: string }[]).map((row) => row.slug))

  if (!taken.has(base)) return base

  const prefix = base.slice(0, 56)
  let suffix = 2
  while (taken.has(`${prefix}-${suffix}`)) suffix += 1
  return `${prefix}-${suffix}`
}

export async function createCategory(input: unknown): Promise<ActionResult> {
  const auth = await getAuthed()
  if (!auth) return NO_SESSION
  const { supabase } = auth

  const parsed = categorySchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }

  const slug = await uniqueSlug(supabase, parsed.data.label)

  let sortOrder = parsed.data.sort_order
  if (sortOrder === null) {
    const { data: last } = await supabase
      .from('categories')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle()
    sortOrder = ((last as { sort_order: number } | null)?.sort_order ?? 0) + 1
  }

  const { error } = await supabase.from('categories').insert({
    slug,
    label: parsed.data.label,
    sort_order: sortOrder,
  })

  if (error) {
    if (error.code === '23505') return { ok: false, error: 'Ya existe una categoría con ese nombre.' }
    return { ok: false, error: 'No se pudo crear la categoría.' }
  }

  revalidateCategories()
  return { ok: true }
}

export async function updateCategory(slug: string, input: unknown): Promise<ActionResult> {
  const auth = await getAuthed()
  if (!auth) return NO_SESSION
  const { supabase } = auth

  const parsedSlug = slugSchema.safeParse(slug)
  if (!parsedSlug.success) return { ok: false, error: 'Categoría inválida.' }

  const parsed = categorySchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }

  // El slug es inmutable desde el panel: sólo se actualizan nombre y orden.
  const patch: { label: string; sort_order?: number } = { label: parsed.data.label }
  if (parsed.data.sort_order !== null) patch.sort_order = parsed.data.sort_order

  const { data, error } = await supabase
    .from('categories')
    .update(patch)
    .eq('slug', parsedSlug.data)
    .select('slug')

  if (error) {
    if (error.code === '23505') return { ok: false, error: 'Ya existe una categoría con ese nombre.' }
    return { ok: false, error: 'No se pudo actualizar la categoría.' }
  }
  if (!data || data.length === 0) return { ok: false, error: 'No se encontró la categoría.' }

  revalidateCategories()
  return { ok: true }
}

export async function deleteCategory(slug: string): Promise<ActionResult> {
  const auth = await getAuthed()
  if (!auth) return NO_SESSION
  const { supabase } = auth

  const parsedSlug = slugSchema.safeParse(slug)
  if (!parsedSlug.success) return { ok: false, error: 'Categoría inválida.' }

  const [{ count: plantCount, error: plantError }, { count: categoryCount, error: categoryError }] =
    await Promise.all([
      supabase.from('plants').select('id', { count: 'exact', head: true }).eq('category', parsedSlug.data),
      supabase.from('categories').select('slug', { count: 'exact', head: true }),
    ])

  if (plantError || categoryError) return { ok: false, error: 'No se pudo comprobar la categoría.' }

  const used = plantCount ?? 0
  if (used > 0) {
    return {
      ok: false,
      error: `No se puede eliminar: ${used === 1 ? '1 planta usa' : `${used} plantas usan`} esta categoría. Reasígnalas primero.`,
    }
  }

  if ((categoryCount ?? 0) <= 1) {
    return { ok: false, error: 'Debe existir al menos una categoría. Crea otra antes de eliminar esta.' }
  }

  const { data, error } = await supabase
    .from('categories')
    .delete()
    .eq('slug', parsedSlug.data)
    .select('slug')

  if (error) {
    if (error.code === '23503') {
      return { ok: false, error: 'No se puede eliminar: hay plantas usando esta categoría.' }
    }
    return { ok: false, error: 'No se pudo eliminar la categoría.' }
  }
  if (!data || data.length === 0) return { ok: false, error: 'No se encontró la categoría.' }

  revalidateCategories()
  return { ok: true }
}
