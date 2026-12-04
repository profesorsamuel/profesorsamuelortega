-- Ejecutar en Supabase SQL Editor antes del cierre.
create or replace function public.inscripciones_cerradas()
returns boolean language sql stable as $$
 select now() >= timestamptz '2026-12-04 11:50:00-05';
$$;
grant execute on function public.inscripciones_cerradas() to anon, authenticated;

create or replace function public.bloquear_registro_tardio()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if clock_timestamp() >= timestamptz '2026-12-04 11:50:00-05'
 and not exists (select 1 from public.registros where cedula=NEW.cedula and creado_en < timestamptz '2026-12-04 11:50:00-05') then
  raise exception 'inscripciones_cerradas';
 end if;
 return NEW;
end;
$$;
drop trigger if exists cierre_inscripciones on public.registros;
create trigger cierre_inscripciones before insert on public.registros
for each row execute function public.bloquear_registro_tardio();
