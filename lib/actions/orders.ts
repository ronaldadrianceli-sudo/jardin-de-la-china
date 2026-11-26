// lib/actions/orders.ts
'use server'

import { revalidateTag } from 'next/cache'
import { z } from 'zod'
import { createPublicClient } from '@/lib/supabase/public'
import type { OrderLine } from '@/lib/types'
import { currentPrice, plantStock } from '@/lib/utils'

const itemSchema = z.object({
  id: z.string().uuid('Planta inválida'),
  quantity: z.number().int().min(1, 'Cantidad inválida').max(99, 'Cantidad demasiado alta'),
})

const orderInputSchema = z.object({
  items: z.array(itemSchema).min(1, 'Tu carrito está vacío').max(50, 'Demasiados productos'),
})

export type CreateOrderResult =
  | { ok: true; orderId: number; total: number; items: OrderLine[] }
  | { ok: false; error: string }

type OrderPlant = {
  id: string
  name: string
  price: number
  precio_oferta: number | null
  available: boolean
  stock?: number | null
}

/**
 * Registra el pedido en Supabase y descuenta stock.
 *
 * El total y la disponibilidad se recalculan en el servidor: nunca se confía en los
 * precios que llegan desde el navegador. La función SQL `create_order` inserta el
 * pedido y devuelve el id autoincremental en una sola transacción.
 */
export async function createOrder(input: unknown): Promise<CreateOrderResult> {
  const parsed = orderInputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }
  }

  const supabase = createPublicClient()
  const ids = [...new Set(parsed.data.items.map((item) => item.id))]

  const { data, error } = await supabase
    .from('plants')
    .select('id,name,price,precio_oferta,available,stock')
    .in('id', ids)

  if (error) {
    return { ok: false, error: 'No pudimos verificar el catálogo. Intenta de nuevo.' }
  }

  const plants = new Map(
    ((data ?? []) as OrderPlant[]).map((plant) => [plant.id, plant])
  )

  const lines: OrderLine[] = []
  let total = 0

  for (const item of parsed.data.items) {
    const plant = plants.get(item.id)
    if (!plant) {
      return { ok: false, error: 'Una de las plantas ya no está disponible. Actualiza tu carrito.' }
    }
    if (!plant.available || plantStock(plant) <= 0) {
      return { ok: false, error: `«${plant.name}» está agotada. Actualiza tu carrito.` }
    }
    if (plantStock(plant) < item.quantity) {
      return {
        ok: false,
        error: `Sólo quedan ${plantStock(plant)} unidades de «${plant.name}». Actualiza tu carrito.`,
      }
    }

    const lineTotal = Math.round(currentPrice(plant) * item.quantity * 100) / 100
    total += lineTotal
    lines.push({ name: plant.name, quantity: item.quantity, lineTotal })
  }

  total = Math.round(total * 100) / 100

  const { data: orderId, error: rpcError } = await supabase.rpc('create_order', {
    p_total: total,
    p_items: parsed.data.items,
  })

  if (rpcError || orderId === null || orderId === undefined) {
    const message = rpcError?.message ?? ''
    if (/stock_insuficiente/.test(message)) {
      return {
        ok: false,
        error: 'Alguna planta de tu carrito ya no tiene esa cantidad disponible. Revisa tu carrito.',
      }
    }
    const missing = rpcError?.code === 'PGRST202' || /could not find the function/i.test(message)
    return {
      ok: false,
      error: missing
        ? 'El sistema de pedidos aún no está configurado. Ejecuta la migración 007_orders.sql.'
        : 'No pudimos registrar el pedido. Intenta de nuevo.',
    }
  }

  // El stock cambió: invalida la caché pública del catálogo y de las fichas.
  revalidateTag('plants')

  return { ok: true, orderId: Number(orderId), total, items: lines }
}
