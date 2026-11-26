// lib/types.ts
export interface PlantCategory {
  slug: string
  label: string
  sort_order: number
}

/** Clave de categoría (`categories.slug`). */
export type Category = string

export interface Plant {
  id: string
  name: string
  nombre_cientifico: string | null
  description: string | null
  category: string
  price: number
  precio_oferta: number | null
  available: boolean
  /** Unidades disponibles. Si llega a 0, `available` pasa a false. */
  stock: number
  luz: string | null
  riego: string | null
  disponibilidad: string | null
  video_url: string | null
  image_urls: string[]
  created_at: string
  updated_at: string
}

/** Línea del pedido tal como se muestra en el mensaje de WhatsApp. */
export interface OrderLine {
  name: string
  quantity: number
  lineTotal: number
}

export type ActionResult = { ok: true } | { ok: false; error: string }

export interface SiteSettings {
  logo_url: string | null
}
