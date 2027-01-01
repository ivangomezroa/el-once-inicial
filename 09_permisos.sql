-- ═══════════════════ PERMISOS POR PERSONA ═══════════════════
-- Hasta ahora el rol decidía quién ESCRIBE, pero para LEER bastaba con
-- ser miembro del espacio: cualquier entrenador invitado podía pedir la
-- tabla de jugadores entera con su propia sesión. Esconder el icono en
-- la pantalla de inicio no arregla eso, porque la interfaz no manda.
--
-- A partir de aquí cada miembro lleva sus permisos por ÁREA y las reglas
-- de la base los respetan. Las áreas son dos, porque son las dos que
-- tienen tablas propias:
--
--   captacion → jugadores y campogramas
--   analisis  → informes, rivales y eventos (calendario)
--
-- Lo demás (tareas, sesiones y ajustes) es el trabajo común del cuerpo
-- técnico: pizarra, planilla, planificación y datos del equipo. Eso lo
-- siguen viendo todos los miembros.
--
-- Idempotente: se puede aplicar las veces que haga falta.

begin;

-- ── 1. Dónde se guardan ───────────────────────────────────────
alter table public.miembros
  add column if not exists permisos jsonb not null default '{}'::jsonb;
alter table public.invitaciones
  add column if not exists permisos jsonb not null default '{}'::jsonb;

comment on column public.miembros.permisos is
  'Áreas con acceso, por persona: {"captacion":false,"analisis":true}. '
  'Lo que no esté nombrado se da por permitido.';

-- ── 2. El ayudante ────────────────────────────────────────────
-- Ausente = permitido, para que nadie pierda acceso por aplicar esto.
-- El propietario entra siempre, pase lo que pase en la columna: si no,
-- un error al guardar podría dejar el espacio sin nadie que lo gobierne.
create or replace function public.puede_area(p_espacio uuid, p_area text)
returns boolean language sql security definer stable set search_path = public as $fn$
  select exists (
    select 1 from public.miembros m
    where m.espacio_id = p_espacio
      and m.perfil_id  = auth.uid()
      and ( m.rol = 'propietario'
            or coalesce((m.permisos ->> p_area)::boolean, true) )
  );
$fn$;

-- ── 3. Las reglas por tabla ───────────────────────────────────
-- Mismo patrón que el esquema original, pero añadiendo el área.
do $blk$
declare t text; a text;
begin
  foreach t in array array['jugadores','campogramas','informes','rivales','eventos'] loop
    a := case when t in ('jugadores','campogramas') then 'captacion' else 'analisis' end;

    execute format('drop policy if exists p_%1$s_sel on public.%1$s', t);
    execute format('create policy p_%1$s_sel on public.%1$s for select using (public.es_miembro(espacio_id) and public.puede_area(espacio_id, %2$L))', t, a);

    execute format('drop policy if exists p_%1$s_ins on public.%1$s', t);
    execute format('create policy p_%1$s_ins on public.%1$s for insert with check (public.puede_editar(espacio_id) and public.puede_area(espacio_id, %2$L))', t, a);

    execute format('drop policy if exists p_%1$s_upd on public.%1$s', t);
    execute format('create policy p_%1$s_upd on public.%1$s for update using (public.puede_editar(espacio_id) and public.puede_area(espacio_id, %2$L)) with check (public.puede_editar(espacio_id) and public.puede_area(espacio_id, %2$L))', t, a);

    execute format('drop policy if exists p_%1$s_del on public.%1$s', t);
    execute format('create policy p_%1$s_del on public.%1$s for delete using (public.puede_editar(espacio_id) and public.puede_area(espacio_id, %2$L))', t, a);
  end loop;
end $blk$;

-- ── 4. Que la invitación lleve ya los permisos ────────────────
-- OJO: `invitar` ya tenía un cuarto parámetro, el cargo (08_cargos.sql).
-- Añadir otro de cuatro con `permisos` crearía una SEGUNDA función con el
-- mismo nombre, y entonces una llamada de tres argumentos no sabría a cuál
-- ir ("function is not unique"). Así que aquí se deja UNA sola, con los
-- dos, y se borran las variantes viejas.
drop function if exists public.invitar(uuid, text, rol_espacio);
drop function if exists public.invitar(uuid, text, rol_espacio, text);
drop function if exists public.invitar(uuid, text, rol_espacio, jsonb);

create or replace function public.invitar(
  p_espacio  uuid,
  p_email    text,
  p_rol      rol_espacio default 'entrenador',
  p_cargo    text  default null,
  p_permisos jsonb default '{}'::jsonb)
returns text language plpgsql security definer set search_path = public as $fn$
declare v_token text;
begin
  if not public.es_propietario(p_espacio) then
    raise exception 'Solo el propietario puede invitar';
  end if;
  insert into public.invitaciones (espacio_id, email, rol, cargo, permisos, invitado_por)
  values (p_espacio, lower(trim(p_email)), p_rol,
          nullif(trim(coalesce(p_cargo,'')),''),
          coalesce(p_permisos,'{}'::jsonb), auth.uid())
  returning token into v_token;
  return v_token;
end $fn$;

-- Al aceptarla viajan las dos cosas: el cargo (que ya estaba) y los permisos.
create or replace function public.aceptar_invitacion(p_token text)
returns uuid language plpgsql security definer set search_path = public as $fn$
declare
  v_espacio uuid; v_rol rol_espacio; v_email text; v_mi_email text;
  v_cargo text; v_perm jsonb;
begin
  if auth.uid() is null then raise exception 'Hay que iniciar sesión'; end if;

  select espacio_id, rol, email, cargo, coalesce(permisos,'{}'::jsonb)
    into v_espacio, v_rol, v_email, v_cargo, v_perm
  from public.invitaciones
  where token = p_token and aceptada_en is null and caduca_en > now();

  if v_espacio is null then raise exception 'Invitación no válida o caducada'; end if;

  select email into v_mi_email from public.perfiles where id = auth.uid();
  if lower(coalesce(v_mi_email,'')) <> lower(v_email) then
    raise exception 'Esta invitación es para otro correo';
  end if;

  insert into public.miembros (espacio_id, perfil_id, rol, cargo, permisos)
  values (v_espacio, auth.uid(), v_rol, v_cargo, v_perm)
  on conflict (espacio_id, perfil_id) do update
    set rol      = excluded.rol,
        -- si la invitación no trae cargo, se respeta el que ya tuviera
        cargo    = coalesce(excluded.cargo, public.miembros.cargo),
        permisos = excluded.permisos;

  update public.invitaciones set aceptada_en = now() where token = p_token;
  return v_espacio;
end $fn$;

-- ── 5. Para que la app sepa qué enseñar ───────────────────────
-- Mis permisos en un espacio, ya resueltos (el propietario lo tiene todo).
create or replace function public.mis_permisos(p_espacio uuid)
returns jsonb language sql security definer stable set search_path = public as $fn$
  select jsonb_build_object(
           'rol', m.rol,
           'captacion', public.puede_area(p_espacio,'captacion'),
           'analisis',  public.puede_area(p_espacio,'analisis'))
  from public.miembros m
  where m.espacio_id = p_espacio and m.perfil_id = auth.uid();
$fn$;

-- La lista de quién está dentro, con su rol y sus permisos, para la
-- pantalla de Cuenta y equipo. La ven los miembros del espacio.
create or replace function public.miembros_del_espacio(p_espacio uuid)
returns table (perfil_id uuid, email text, nombre text, rol rol_espacio, permisos jsonb)
language sql security definer stable set search_path = public as $fn$
  select m.perfil_id, p.email, p.nombre, m.rol, coalesce(m.permisos,'{}'::jsonb)
  from public.miembros m
  join public.perfiles p on p.id = m.perfil_id
  where m.espacio_id = p_espacio and public.es_miembro(p_espacio)
  order by (m.rol = 'propietario') desc, lower(coalesce(p.nombre, p.email));
$fn$;

-- Cambiar los permisos de alguien. Solo el propietario, y nunca los
-- suyos propios: si se quitara Captación a sí mismo no podría volver a
-- dárselos desde la app.
create or replace function public.poner_permisos(
  p_espacio uuid, p_perfil uuid, p_permisos jsonb)
returns void language plpgsql security definer set search_path = public as $fn$
begin
  if not public.es_propietario(p_espacio) then
    raise exception 'Solo el propietario puede cambiar los permisos';
  end if;
  if p_perfil = auth.uid() then
    raise exception 'No puedes cambiarte los permisos a ti mismo';
  end if;
  update public.miembros
     set permisos = coalesce(p_permisos,'{}'::jsonb)
   where espacio_id = p_espacio and perfil_id = p_perfil;
end $fn$;

commit;
