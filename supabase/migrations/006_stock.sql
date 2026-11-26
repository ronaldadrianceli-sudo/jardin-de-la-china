-- supabase/migrations/006_stock.sql
-- Fase 3: stock numérico por planta.
-- Ejecutar DESPUÉS de 001–005 y ANTES de desplegar el código que usa `stock`.
--
-- Regla de negocio: `stock` es la cantidad de unidades disponibles. Cuando llega a 0,
-- la planta queda automáticamente como no disponible (`available = false`) para que
-- desaparezca de la compra, sin borrar la ficha pública.

-- ========== 1. Columna stock ==========
alter table public.plants
  add column if not exists stock integer not null default 1;

alter table public.plants drop constraint if exists plants_stock_check;
alter table public.plants
  add constraint plants_stock_check check (stock >= 0);

comment on column public.plants.stock is
  'Unidades disponibles. Al llegar a 0 la planta se marca como no disponible.';

-- ========== 2. Sincronización automática con `available` ==========
-- Se aplica en cualquier escritura: panel de administración o función create_order().
create or replace function public.sync_plant_availability()
returns trigger
language plpgsql
as $$
begin
  if new.stock <= 0 then
    new.available := false;
  end if;
  return new;
end;
$$;

drop trigger if exists plants_sync_availability on public.plants;
create trigger plants_sync_availability
  before insert or update of stock, available on public.plants
  for each row execute function public.sync_plant_availability();

-- ========== 3. Datos existentes ==========
-- Las filas existentes reciben stock = 1 por el DEFAULT. Si alguna quedó en 0 por una
-- carga manual, se marca como agotada.
update public.plants
   set available = false
 where stock <= 0
   and available is distinct from false;

-- Notas:
-- - El panel también fuerza `available = false` al guardar stock 0 (validación de app).
-- - Si el admin repone stock, debe volver a activar "Disponible" manualmente.
