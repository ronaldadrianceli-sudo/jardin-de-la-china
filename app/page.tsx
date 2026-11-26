// app/page.tsx
import Catalog from '@/components/Catalog'
import Hero from '@/components/Hero'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import { getCategories, getPlants } from '@/lib/data'
import { plantStock } from '@/lib/utils'

// La home depende de ?categoria= y de datos que cambian desde el admin: se renderiza por
// petición (con caché de datos) en lugar de prerenderizarse en el build.
export const dynamic = 'force-dynamic'

export default async function HomePage({
  searchParams,
}: {
  searchParams: { categoria?: string | string[] }
}) {
  // Se carga el catálogo completo (una sola entrada de caché) y las categorías dinámicas.
  // El filtro por categoría y la búsqueda se aplican en el navegador para que sean instantáneos.
  const [plants, categories] = await Promise.all([getPlants(), getCategories()])

  const requested = searchParams.categoria
  const active =
    typeof requested === 'string' && categories.some((category) => category.slug === requested)
      ? requested
      : undefined

  // Para el hero: la primera planta disponible con foto; si no hay, la primera con foto.
  const featured =
    plants.find((plant) => plant.available && plantStock(plant) > 0 && plant.image_urls.length > 0) ??
    plants.find((plant) => plant.image_urls.length > 0)

  return (
    <>
      <SiteHeader />
      <main>
        <Hero featured={featured} />

        <section
          id="catalogo"
          className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-16 sm:px-6"
        >
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Catálogo</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-brand-ink sm:text-4xl">
                Encuentra tu próxima planta
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-brand-dark/55">
              Filtra por categoría o busca por nombre. Todas las plantas se pueden pedir por
              WhatsApp.
            </p>
          </div>

          <Catalog plants={plants} categories={categories} initialCategory={active} />
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
