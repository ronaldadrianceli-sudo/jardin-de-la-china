// lib/validation.ts
import { z } from 'zod'
import { htmlToText } from '@/lib/richtext'
import { ALLOWED_MIME, ECUADOR_PROVINCES, MAX_IMAGES, MAX_IMAGE_BYTES } from '@/lib/constants'

/** Texto libre opcional: se recorta y un valor vacío se guarda como null. */
const optionalText = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`).nullable()

const categorySlug = z
  .string()
  .trim()
  .min(1, 'Selecciona una categoría')
  .max(60, 'Categoría inválida')
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Categoría inválida')

const plantBase = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(120, 'Máximo 120 caracteres'),
  nombre_cientifico: optionalText(160),
  // Contiene HTML del editor enriquecido; la longitud se valida sobre el texto visible.
  description: z
    .string()
    .max(20000, 'La descripción es demasiado larga')
    .refine((v) => htmlToText(v).length > 0, 'La descripción es obligatoria')
    .refine((v) => htmlToText(v).length <= 2000, 'Máximo 2000 caracteres de texto'),
  category: categorySlug,
  price: z
    .number({ required_error: 'El precio es obligatorio', invalid_type_error: 'Ingresa un precio válido' })
    .positive('El precio debe ser mayor a 0')
    .max(99999999.99, 'Precio demasiado alto'),
  precio_oferta: z
    .number({ invalid_type_error: 'Ingresa un precio de oferta válido' })
    .positive('El precio de oferta debe ser mayor a 0')
    .max(99999999.99, 'Precio demasiado alto')
    .nullable(),
  available: z.boolean(),
  stock: z
    .number({ required_error: 'El stock es obligatorio', invalid_type_error: 'Ingresa un stock válido' })
    .int('El stock debe ser un número entero')
    .min(0, 'El stock no puede ser negativo')
    .max(9999, 'Stock demasiado alto'),
  luz: optionalText(120),
  riego: optionalText(200),
  disponibilidad: optionalText(200),
})

function offerIsLower(d: { price: number; precio_oferta: number | null }): boolean {
  return d.precio_oferta === null || d.precio_oferta < d.price
}
const offerIssue = { message: 'El precio de oferta debe ser menor al precio normal', path: ['precio_oferta'] }

/** Campos del formulario (sin imágenes). */
export const plantSchema = plantBase.refine(offerIsLower, offerIssue)
export type PlantInput = z.infer<typeof plantSchema>

/** Lo que recibe el Server Action: campos + URLs finales (en orden; la primera es la portada). */
export const plantPayloadSchema = plantBase
  .extend({
    image_urls: z
      .array(z.string().url().max(2048))
      .min(1, 'Agrega al menos una foto.')
      .max(MAX_IMAGES, `Máximo ${MAX_IMAGES} fotos.`),
  })
  .refine(offerIsLower, offerIssue)
export type PlantPayload = z.infer<typeof plantPayloadSchema>

/** Sólo dígitos, para validar cédula y celular sin exigir un formato estricto. */
function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

/** Formulario público de checkout. La dirección sólo es obligatoria con Tramaco. */
export const checkoutSchema = z
  .object({
    nombres: z
      .string()
      .trim()
      .min(3, 'Ingresa tu nombre completo')
      .max(120, 'Máximo 120 caracteres'),
    cedula: z
      .string()
      .trim()
      .refine((value) => /^\d{10}$/.test(digitsOnly(value)), 'La cédula debe tener 10 dígitos'),
    celular: z
      .string()
      .trim()
      .refine((value) => {
        const digits = digitsOnly(value)
        return digits.length >= 9 && digits.length <= 13
      }, 'Ingresa un celular válido'),
    provincia: z
      .string()
      .trim()
      .min(1, 'Selecciona una provincia')
      .refine(
        (value) => (ECUADOR_PROVINCES as readonly string[]).includes(value),
        'Selecciona una provincia válida'
      ),
    ciudad: z.string().trim().min(2, 'Ingresa tu ciudad').max(80, 'Máximo 80 caracteres'),
    tipo_envio: z.enum(['tramaco', 'terminal'], {
      errorMap: () => ({ message: 'Selecciona un tipo de envío' }),
    }),
    direccion: z.string().trim().max(300, 'Máximo 300 caracteres').optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.tipo_envio === 'tramaco' && data.direccion.trim().length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['direccion'],
        message: 'La dirección es obligatoria para envíos por Tramaco',
      })
    }
  })
export type CheckoutInput = z.infer<typeof checkoutSchema>

export const loginSchema = z.object({
  email: z.string().trim().email('Correo inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
})
export type LoginInput = z.infer<typeof loginSchema>

/** Formulario de categorías del panel. `sort_order` vacío = al final (sólo al crear). */
export const categorySchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(60, 'Máximo 60 caracteres'),
  sort_order: z
    .number({ invalid_type_error: 'Ingresa un número válido' })
    .int('Debe ser un número entero')
    .min(0, 'El orden no puede ser negativo')
    .max(9999, 'Orden demasiado alto')
    .nullable(),
})
export type CategoryInput = z.infer<typeof categorySchema>

/** Devuelve un mensaje de error o null si la imagen es válida. */
export function validateImage(file: { type: string; size: number }): string | null {
  if (!(ALLOWED_MIME as readonly string[]).includes(file.type)) {
    return 'Formato no permitido. Usa JPG, PNG o WebP.'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'La imagen es muy pesada. El tamaño máximo permitido es de 1.5 MB. Por favor, comprímela.'
  }
  return null
}
