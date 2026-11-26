// lib/constants.ts
export const BUCKET = 'plantas'
export const MAX_IMAGES = 8
export const LOGO_PREFIX = 'logo/' // carpeta del logo dentro del bucket
export const VIDEO_PREFIX = 'videos/' // carpeta de videos antiguos (sólo para borrarlos)
export const MAX_LOGO_BYTES = 1024 * 1024 // 1 MB
// Segundos de caché de datos públicos (se invalida al instante con revalidateTag en cada cambio)
export const REVALIDATE_SECONDS = 300
export const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024 // 1.5 MB
export const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

/** Provincias de Ecuador para el checkout. */
export const ECUADOR_PROVINCES = [
  'Azuay',
  'Bolívar',
  'Cañar',
  'Carchi',
  'Chimborazo',
  'Cotopaxi',
  'El Oro',
  'Esmeraldas',
  'Galápagos',
  'Guayas',
  'Imbabura',
  'Loja',
  'Los Ríos',
  'Manabí',
  'Morona Santiago',
  'Napo',
  'Orellana',
  'Pastaza',
  'Pichincha',
  'Santa Elena',
  'Santo Domingo de los Tsáchilas',
  'Sucumbíos',
  'Tungurahua',
  'Zamora Chinchipe',
] as const

/** Etiquetas visibles de los métodos de envío. */
export const DELIVERY_LABELS = {
  tramaco: 'Tramaco',
  terminal: 'Terminal Terrestre',
} as const

export type DeliveryMethod = keyof typeof DELIVERY_LABELS
