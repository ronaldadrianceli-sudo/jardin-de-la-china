// components/PlantCard.tsx
// Tarjeta del catálogo. Se renderiza en el servidor dentro de <Catalog /> (cliente) y en la
// ficha de detalle; los eventos viven en componentes cliente hijos (carrito, galería).
import Link from 'next/link'
import { ImageOff, PackageX } from 'lucide-react'
import AddToCartButton from '@/components/cart/AddToCartButton'
import PriceBlock from '@/components/PriceBlock'
import WhatsAppButton from '@/components/WhatsAppButton'
import ZoomableImage from '@/components/ZoomableImage'
import type { Plant } from '@/lib/types'
import { htmlToText } from '@/lib/richtext'
import { hasOffer, plantStock } from '@/lib/utils'

export default function PlantCard({
  plant,
  categoryLabel,
  priority = false,
}: {
  plant: Plant
  categoryLabel?: string
  priority?: boolean
}) {
  const detailHref = `/plantas/${plant.id}`
  const stock = plantStock(plant)
  const available = plant.available && stock > 0
  const lowStock = available && stock <= 3

  return (
    <article className="group/card flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_20px_50px_-36px_rgba(37,42,31,0.55)] ring-1 ring-brand-olive/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-40px_rgba(37,42,31,0.5)]">
      <div className="relative aspect-[4/5] overflow-hidden bg-brand-sand">
        {plant.image_urls.length > 0 ? (
          <ZoomableImage
            images={plant.image_urls}
            alt={plant.name}
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-brand-brown/40">
            <ImageOff className="h-8 w-8" aria-hidden="true" />
            <span className="sr-only">Sin foto</span>
          </div>
        )}

        {!available && (
          <div className="pointer-events-none absolute inset-0 bg-brand-ink/25" aria-hidden="true" />
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          {available ? (
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] shadow-sm backdrop-blur ${
                lowStock
                  ? 'bg-brand-terracotta/95 text-white'
                  : 'bg-white/90 text-brand-olive'
              }`}
            >
              {stock === 1 ? 'Última unidad' : lowStock ? `Últimas ${stock}` : `Quedan ${stock}`}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-ink/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-cream shadow-sm backdrop-blur">
              <PackageX className="h-3 w-3" aria-hidden="true" /> Agotado
            </span>
          )}

          {hasOffer(plant) && available && (
            <span className="rounded-full bg-brand-terracotta px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-sm">
              Oferta
            </span>
          )}
        </div>

        {available && (
          <div className="absolute inset-x-3 bottom-3 z-10 hidden translate-y-2 opacity-0 transition duration-300 group-hover/card:translate-y-0 group-hover/card:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 md:block">
            <AddToCartButton plant={plant} className="shadow-lg" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          {categoryLabel && (
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-brown/65">
              {categoryLabel}
            </p>
          )}
          <h2 className="mt-1 font-display text-xl font-semibold leading-snug text-brand-ink">
            <Link href={detailHref} className="rounded transition hover:text-brand-olive focus-ring">
              {plant.name}
            </Link>
          </h2>
          {plant.nombre_cientifico && (
            <p className="mt-0.5 text-xs italic text-brand-dark/50">{plant.nombre_cientifico}</p>
          )}
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-brand-dark/65">
          {htmlToText(plant.description ?? '')}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <PriceBlock plant={plant} />
          {available && (
            <span className="text-[11px] font-medium text-brand-dark/45">
              {stock === 1 ? 'Última unidad' : `Quedan ${stock}`}
            </span>
          )}
        </div>

        <div className="mt-1 flex flex-col gap-2">
          <AddToCartButton plant={plant} />
          <div className="grid grid-cols-2 gap-2">
            <Link href={detailHref} className="btn-secondary text-xs">
              Ver ficha
            </Link>
            <WhatsAppButton plant={plant} compact />
          </div>
        </div>
      </div>
    </article>
  )
}
