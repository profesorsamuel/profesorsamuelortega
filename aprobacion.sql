-- APROBACIÓN DEL PROFESOR - Pegar completo en Supabase > SQL Editor > Run (una sola vez)
-- No cambia nada de lo que ya existe: solo agrega la columna de aprobación y una consulta.

alter table public.registros add column if not exists aprobado_en timestamptz;

-- El padre solo puede preguntar si SU trabajo ya fue aprobado (por cédula)
create or replace function public.consultar_aprobacion(p_cedula text)
returns json language sql security definer set search_path=public as $$
  select coalesce(
    (select json_build_object('aprobado',aprobado_en is not null)
       from registros where cedula=upper(trim(p_cedula))),
    json_build_object('aprobado',false));
$$;

revoke all on function public.consultar_aprobacion(text) from public;
grant execute on function public.consultar_aprobacion(text) to anon, authenticated;
