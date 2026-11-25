-- supabase/migrations/004_plant_details_and_video.sql
-- Fase 1: campos técnicos de la planta + video.
-- Ejecutar DESPUÉS de 001, 002 y 003, y ANTES de desplegar el código de la Fase 1.

-- ========== 1. Nuevos campos de la ficha ==========
alter table public.plants
  add column if not exists nombre_cientifico text,
  add column if not exists luz               text,
  add column if not exists riego             text,
  add column if not exists disponibilidad    text,
  add column if not exists video_url         text;

comment on column public.plants.nombre_cientifico is 'Nombre científico de la planta (ej. Dypsis lutescens)';
comment on column public.plants.luz               is 'Indicación de luz (ej. Luz indirecta brillante)';
comment on column public.plants.riego             is 'Indicación de riego (ej. 2 veces por semana)';
comment on column public.plants.disponibilidad    is 'Nota descriptiva de disponibilidad (ej. Disponible en vivero)';
comment on column public.plants.video_url         is 'URL pública del video alojado en el bucket plantas/videos/';

-- Los campos de texto son opcionales, pero si se llenan deben cumplir el mismo
-- límite que valida la aplicación en lib/validation.ts.
alter table public.plants drop constraint if exists plants_detailed_text_lengths_check;
alter table public.plants
  add constraint plants_detailed_text_lengths_check
  check (
    (nombre_cientifico is null or char_length(nombre_cientifico) <= 160) and
    (luz               is null or char_length(luz)               <= 120) and
    (riego             is null or char_length(riego)             <= 200) and
    (disponibilidad    is null or char_length(disponibilidad)    <= 200)
  );

-- ========== 2. Storage: permitir video en el bucket existente ==========
-- El bucket `plantas` se creó en 001 sólo para imágenes (5 MB). Para el video
-- se amplía el límite y se agregan los formatos que acepta el formulario.
-- Si tu proyecto tiene un límite global menor a 50 MB, ajusta file_size_limit.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'plantas',
  'plantas',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
on conflict (id) do update
  set public             = true,
      file_size_limit    = 52428800,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];

-- Las políticas RLS de la tabla y de Storage de 001_init.sql NO cambian:
-- cualquier usuario autenticado puede subir/borrar; la lectura es pública.
