// app/plantas/[id]/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Boxes, Droplets, PackageX, Sun, Truck } from 'lucide-react'
import { z } from 'zod'
import AddToCartButton from '@/components/cart/AddToCartButton'
import PlantGallery from '@/components/PlantGallery'
import PriceBlock from '@/components/PriceBlock'
import RichText from '@/components/RichText'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import WhatsAppButton from '@/components/WhatsAppButton'
import { getCategories, getPlant } from '@/lib/data'
import { htmlToText } from '@/lib/richtext'
import type { Plant } from '@/lib/types'
import { hasOffer, plantStock } from '@/lib/utils'

const idSchema = z.string().uuid()

// ISR: sin cookies ni searchParams en esta ruta, así que Next la cachea y la regenera cada 5 min
// (o al instante cuando un Server Action llama a revalidateTag/revalidatePath).
export const revalidate = 300

// Lista vacía: no se prerenderiza nada en el build, pero cada ficha se genera en la primera visita
// y queda en caché (ISR bajo demanda). Sin esto Next la trata como totalmente dinámica.
export function generateStaticParams(): { id: string }[] {
  return []
}

async function loadPlant(id: string): Promise<Plant | null> {
  if (!idSchema.safeParse(id).success) return null
  return getPlant(id)
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const plant = await loadPlant(params.id)
  if (!plant) return { title: 'Planta no encontrada | El Jardín de la China' }

  const description = htmlToText(plant.description ?? '').slice(0, 160)
  return {
    title: `${plant.name} | El Jardín de la China`,
    description,
    openGraph: {
      title: plant.name,
      description,
      type: 'website',
      images: plant.image_urls[0] ? [{ url: plant.image_urls[0], alt: plant.name }] : undefined,
    },
  }
}

export default async function PlantDetailPage({ params }: { params: { id: string } }) {
  const [plant, categories] = await Promise.all([loadPlant(params.id), getCategories()])
  if (!plant) notFound()

  const categoryLabel =
    categories.find((category) => category.slug === plant.category)?.label ?? plant.category
  const stock = plantStock(plant)
  const available = plant.available && stock > 0

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <Link
          href="/#catalogo"
          className="mb-8 inline-flex items-center gap-2 rounded-full text-sm font-medium text-brand-brown transition hover:text-brand-olive focus-ring"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al catálogo
        </Link>

        <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <PlantGallery images={plant.image_urls} alt={plant.name} />

          <div className="flex flex-col gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {available ? (
                  <span className="rounded-full bg-brand-sage/25 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-olive">
                    Disponible
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-ink/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cream">
                    <PackageX className="h-3 w-3" aria-hidden="true" /> Agotado
                  </span>
                )}
                {hasOffer(plant) && available && (
                  <span className="rounded-full bg-brand-terracotta px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                    Oferta
                  </span>
                )}
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-brown/65">
                  {categoryLabel}
                </span>
              </div>

              <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] text-brand-ink sm:text-5xl">
                {plant.name}
              </h1>
              {plant.nombre_cientifico && (
                <p className="mt-2 text-sm italic text-brand-dark/55">{plant.nombre_cientifico}</p>
              )}
            </div>

            <PriceBlock plant={plant} size="lg" />

            <div
              className={`rounded-2xl p-4 ring-1 ${
                available
                  ? 'bg-brand-sage/15 ring-brand-olive/15'
                  : 'bg-red-50 ring-red-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {available ? (
                  <Boxes className="h-5 w-5 shrink-0 text-brand-olive" aria-hidden="true" />
                ) : (
                  <PackageX className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                )}
                <p className="font-semibold text-brand-ink">
                  {available
                    ? `Quedan ${stock} ${stock === 1 ? 'unidad disponible' : 'unidades disponibles'}`
                    : 'Agotado por ahora'}
                </p>
              </div>
              {available && stock <= 3 && (
                <p className="mt-1 pl-7 text-xs text-brand-brown">
                  Últimas unidades: asegura la tuya antes de que se agoten.
                </p>
              )}
              {!available && (
                <p className="mt-1 pl-7 text-xs text-red-800">
                  Escríbenos por WhatsApp para avisarte cuando vuelva a estar disponible.
                </p>
              )}
            </div>

            {plant.description && <RichText html={plant.description} />}

            {(plant.luz || plant.riego || plant.disponibilidad) && (
              <dl className="grid gap-3 sm:grid-cols-2">
                {plant.luz && (
                  <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-brand-olive/10">
                    <dt className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-brown/70">
                      <Sun className="h-4 w-4 text-brand-olive" aria-hidden="true" /> Luz
                    </dt>
                    <dd className="mt-1 text-sm text-brand-dark/80">{plant.luz}</dd>
                  </div>
                )}
                {plant.riego && (
                  <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-brand-olive/10">
                    <dt className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-brown/70">
                      <Droplets className="h-4 w-4 text-brand-olive" aria-hidden="true" /> Riego
                    </dt>
                    <dd className="mt-1 text-sm text-brand-dark/80">{plant.riego}</dd>
                  </div>
                )}
                {plant.disponibilidad && (
                  <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-brand-olive/10 sm:col-span-2">
                    <dt className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-brown/70">
                      <Truck className="h-4 w-4 text-brand-olive" aria-hidden="true" /> Entrega
                    </dt>
                    <dd className="mt-1 text-sm text-brand-dark/80">{plant.disponibilidad}</dd>
                  </div>
                )}
              </dl>
            )}

            <div className="mt-1 flex max-w-md flex-col gap-2">
              <AddToCartButton plant={plant} />
              <WhatsAppButton plant={plant} />
              <p className="text-center text-xs text-brand-dark/50">
                Coordinamos pago y envío por WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
