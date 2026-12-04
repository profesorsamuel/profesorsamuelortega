-- GRACIAS POR EXISTIR - Pegar completo en Supabase > SQL Editor > Run
create extension if not exists pgcrypto;

create table if not exists public.registros(
  id uuid primary key default gen_random_uuid(),
  creado_en timestamptz not null default now(),
  nombre text not null check (char_length(trim(nombre)) between 2 and 60),
  apellido text not null check (char_length(trim(apellido)) between 2 and 60),
  whatsapp text not null check (whatsapp ~ '^\+507[0-9]{8}$'),
  cedula text not null unique check (cedula ~ '^(PE|E|N|[0-9]{1,2}(AV|PI)?)-[0-9]{1,4}-[0-9]{1,6}$'),
  foto_cedula_path text,
  foto_cedula_eliminada boolean not null default false,
  estudiante_nombre text not null check (char_length(trim(estudiante_nombre)) between 3 and 100),
  estudiante_cedula text check (estudiante_cedula is null or estudiante_cedula ~ '^(PE|E|N|[0-9]{1,2}(AV|PI)?)-[0-9]{1,4}-[0-9]{1,6}$'),
  estudiante_sin_cedula boolean not null default false,
  estudiante_dato_alterno text,
  grupo text not null default '9C' check (grupo = '9C'),
  consentimiento boolean not null check (consentimiento = true),
  paso_actual int not null default 3 check (paso_actual between 1 and 6),
  foto_familia_path text,
  completado_en timestamptz,
  codigo_constancia text not null unique default ('GPE-' || upper(substr(md5(random()::text || clock_timestamp()::text),1,6))),
  check ((estudiante_sin_cedula and estudiante_dato_alterno is not null) or (not estudiante_sin_cedula and estudiante_cedula is not null))
);

alter table public.registros enable row level security;
revoke all on public.registros from anon;
drop policy if exists docente_todo on public.registros;
create policy docente_todo on public.registros for all to authenticated using (true) with check (true);

-- Guardar o actualizar el registro propio (por cédula)
create or replace function public.guardar_registro(p_nombre text,p_apellido text,p_whatsapp text,p_cedula text,p_foto text,p_est text,p_est_ced text,p_sin boolean,p_alt text,p_consent boolean)
returns json language plpgsql security definer set search_path=public as $$
declare r registros;
begin
  insert into registros(nombre,apellido,whatsapp,cedula,foto_cedula_path,estudiante_nombre,estudiante_cedula,estudiante_sin_cedula,estudiante_dato_alterno,consentimiento,paso_actual)
  values(trim(p_nombre),trim(p_apellido),p_whatsapp,upper(trim(p_cedula)),p_foto,trim(p_est),nullif(upper(trim(p_est_ced)),''),coalesce(p_sin,false),nullif(trim(p_alt),''),p_consent,3)
  on conflict (cedula) do update set nombre=excluded.nombre,apellido=excluded.apellido,whatsapp=excluded.whatsapp,
    foto_cedula_path=coalesce(excluded.foto_cedula_path,registros.foto_cedula_path),estudiante_nombre=excluded.estudiante_nombre,
    estudiante_cedula=excluded.estudiante_cedula,estudiante_sin_cedula=excluded.estudiante_sin_cedula,
    estudiante_dato_alterno=excluded.estudiante_dato_alterno,paso_actual=greatest(registros.paso_actual,3)
    where registros.completado_en is null
  returning * into r;
  return json_build_object('ok',true);
end $$;

-- Consultar solo lo mínimo del propio padre
create or replace function public.consultar_progreso(p_cedula text)
returns json language sql security definer set search_path=public as $$
  select coalesce((select json_build_object('existe',true,'paso',paso_actual,'nombre',nombre,'apellido',apellido,'estudiante',estudiante_nombre,'codigo',codigo_constancia,'completado_en',completado_en)
    from registros where cedula=upper(trim(p_cedula))), json_build_object('existe',false));
$$;

-- Avanzar un paso a la vez (no se pueden saltar pasos)
create or replace function public.avanzar_paso(p_cedula text,p_paso int)
returns json language plpgsql security definer set search_path=public as $$
begin
  update registros set paso_actual=p_paso
   where cedula=upper(trim(p_cedula)) and completado_en is null and p_paso between 4 and 5 and p_paso=paso_actual+1;
  if not found then
    if exists(select 1 from registros where cedula=upper(trim(p_cedula)) and paso_actual>=p_paso) then return json_build_object('ok',true); end if;
    raise exception 'paso_no_permitido';
  end if;
  return json_build_object('ok',true);
end $$;

create or replace function public.guardar_foto_familia(p_cedula text,p_path text)
returns json language plpgsql security definer set search_path=public as $$
begin
  update registros set foto_familia_path=p_path where cedula=upper(trim(p_cedula)) and paso_actual=4 and completado_en is null;
  if not found then raise exception 'no_permitido'; end if;
  return json_build_object('ok',true);
end $$;

-- Marcar como completado (solo si ya llegó al paso 5)
create or replace function public.completar(p_cedula text)
returns json language plpgsql security definer set search_path=public as $$
declare r registros;
begin
  update registros set completado_en=coalesce(completado_en,now()),paso_actual=6
   where cedula=upper(trim(p_cedula)) and paso_actual>=5 returning * into r;
  if r.id is null then raise exception 'no_listo'; end if;
  return json_build_object('nombre',r.nombre,'apellido',r.apellido,'estudiante',r.estudiante_nombre,'codigo',r.codigo_constancia,'completado_en',r.completado_en);
end $$;

revoke all on function public.guardar_registro,public.consultar_progreso,public.avanzar_paso,public.guardar_foto_familia,public.completar from public;
grant execute on function public.guardar_registro,public.consultar_progreso,public.avanzar_paso,public.guardar_foto_familia,public.completar to anon, authenticated;

-- Bucket PRIVADO para fotos
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('evidencias','evidencias',false,3145728,array['image/jpeg'])
on conflict (id) do update set public=false,file_size_limit=3145728,allowed_mime_types=array['image/jpeg'];

drop policy if exists "anon sube evidencias" on storage.objects;
drop policy if exists "docente lee evidencias" on storage.objects;
drop policy if exists "docente borra evidencias" on storage.objects;
create policy "anon sube evidencias" on storage.objects for insert to anon with check (bucket_id='evidencias');
create policy "docente lee evidencias" on storage.objects for select to authenticated using (bucket_id='evidencias');
create policy "docente borra evidencias" on storage.objects for delete to authenticated using (bucket_id='evidencias');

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
