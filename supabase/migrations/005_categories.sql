-- supabase/migrations/005_categories.sql
-- Fase 2: categorías dinámicas administrables desde /admin/categorias.
-- Ejecutar DESPUÉS de 001, 002, 003 y 004, y ANTES de desplegar este código.
--
-- Decisión de diseño: `categories.slug` es la clave primaria y `plants.category`
-- sigue siendo texto. Así se conservan los datos, las URLs `?categoria=...` y las
-- consultas existentes; sólo cambia que ahora la categoría debe existir en esta tabla.

-- ========== 1. Tabla de categorías ==========
create table if not exists public.categories (
  slug       text primary key,
  label      text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_slug_check  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  constraint categories_label_check check (char_length(btrim(label)) between 2 and 60)
);

comment on table  public.categories            is 'Categorías del catálogo, administrables desde /admin/categorias';
comment on column public.categories.slug       is 'Identificador estable usado en plants.category y en ?categoria=';
comment on column public.categories.label      is 'Nombre visible en el catálogo y en el formulario de plantas';
comment on column public.categories.sort_order is 'Orden ascendente en los filtros públicos';

-- ========== 2. Categorías iniciales (las que antes estaban fijas en el código) ==========
insert into public.categories (slug, label, sort_order) values
  ('palmas',   'Palmas',              1),
  ('interior', 'Plantas de Interior', 2),
  ('otras',    'Otras',               3)
on conflict (slug) do nothing;

-- Si en la base ya existiera alguna categoría fuera de la lista original, se adopta
-- para que la clave foránea del paso 4 no falle.
insert into public.categories (slug, label, sort_order)
select distinct
  p.category,
  initcap(replace(p.category, '-', ' ')),
  100
from public.plants p
where p.category is not null
  and not exists (select 1 from public.categories c where c.slug = p.category)
on conflict (slug) do nothing;

create unique index if not exists categories_label_lower_idx on public.categories (lower(btrim(label)));
create index if not exists categories_order_idx on public.categories (sort_order, label);

-- ========== 3. updated_at (reutiliza la función de 001) ==========
drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ========== 4. Relación plants.category -> categories.slug ==========
-- La restricción antigua limitaba los valores a ('palmas', 'interior', 'otras').
alter table public.plants drop constraint if exists plants_category_check;
alter table public.plants drop constraint if exists plants_category_fkey;

alter table public.plants
  add constraint plants_category_fkey
  foreign key (category) references public.categories (slug)
  on update cascade
  on delete restrict;

-- ========== 5. RLS ==========
alter table public.categories enable row level security;

drop policy if exists "categories_select_all"  on public.categories;
drop policy if exists "categories_insert_auth" on public.categories;
drop policy if exists "categories_update_auth" on public.categories;
drop policy if exists "categories_delete_auth" on public.categories;

create policy "categories_select_all" on public.categories
  for select to anon, authenticated using (true);

create policy "categories_insert_auth" on public.categories
  for insert to authenticated with check (true);

create policy "categories_update_auth" on public.categories
  for update to authenticated using (true) with check (true);

create policy "categories_delete_auth" on public.categories
  for delete to authenticated using (true);

-- ========== 6. Invalidar la caché pública de categorías ==========
-- No es imprescindible para ejecutar la migración: la app usa el tag 'categories'
-- y lo invalida al crear/editar/eliminar desde el panel. Se deja como recordatorio.
-- La tabla queda vacía de caché al reiniciar el proceso de Next.

-- Notas:
-- - `on delete restrict` impide borrar una categoría con plantas asignadas.
-- - El panel valida lo mismo antes de intentar el DELETE y muestra un mensaje claro.
-- - El slug no se edita desde el panel para no romper enlaces ni datos existentes.
