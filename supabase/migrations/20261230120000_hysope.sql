-- Hysope Sécurité Privée : base de l'espace admin et des formulaires.
-- Rien n'est lisible sans être connecté ET inscrit dans la table « admins ».

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nom text not null default '',
  created_at timestamptz not null default now()
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- Magasins, lignes de planning, agents -----------------------------------------------------------
create table public.sites (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  client text, address text,
  color text check (color ~* '^#[0-9a-f]{6}$'),
  archived_at timestamptz
);
create table public.site_lines (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id),
  label text not null check (length(trim(label)) > 0),
  address text,
  position integer not null default 0,
  weekly_hours jsonb not null default '{}',
  color text check (color ~* '^#[0-9a-f]{6}$'),
  archived_at timestamptz
);
create table public.agents (
  id uuid primary key default gen_random_uuid(),
  last_name text not null, first_name text not null,
  phone text, email text, address_street text, postal_code text, city text,
  card_number text, card_valid_until date, notes text,
  archived_at timestamptz
);
create table public.restrictions (
  agent_id uuid primary key references public.agents (id) on delete cascade,
  rest_weekdays integer[] not null default '{}',
  allowed_line_ids uuid[] not null default '{}'
);

-- Plannings : root_id relie les versions d'un même planning ----------------------------------------
create table public.plannings (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents (id),
  year integer not null check (year between 2024 and 2100),
  month integer not null check (month between 1 and 12),
  target_hours numeric not null check (target_hours > 0),
  total_minutes integer not null default 0,
  status text not null default 'brouillon' check (status in ('brouillon', 'valide')),
  rest_weekdays integer[] not null default '{}',
  unavailable_dates date[] not null default '{}',
  line_ids uuid[] not null default '{}',
  edition_date date, validated_at timestamptz,
  root_id uuid,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index plannings_version on public.plannings ((coalesce(root_id, id)), version);
create index plannings_agent_mois on public.plannings (agent_id, year, month);

create table public.shifts (
  id bigint generated always as identity primary key,
  planning_id uuid not null references public.plannings (id) on delete cascade,
  site_line_id uuid not null references public.site_lines (id),
  day date not null,
  start_time time not null, end_time time not null check (end_time <> start_time),
  pause_minutes integer not null default 0 check (pause_minutes between 0 and 240),
  kind text not null default 'normal' check (kind in ('normal', 'ferie', 'autre')),
  label text check (length(label) <= 40),
  position integer not null default 0
);
create index shifts_planning on public.shifts (planning_id);

-- Enregistre un planning et ses créneaux en une seule opération.
create function public.save_planning(p_planning jsonb, p_shifts jsonb) returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_id uuid := (p_planning ->> 'id')::uuid;
  v_root uuid := (p_planning ->> 'root_id')::uuid;
  v_status text := coalesce(p_planning ->> 'status', 'brouillon');
  v_agent uuid := (p_planning ->> 'agent_id')::uuid;
  v_carte date;
  v_version integer := 1;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé.' using errcode = '42501';
  end if;
  -- Une carte professionnelle expirée empêche la validation, même si l'écran est contourné.
  if v_status = 'valide' then
    select card_valid_until into v_carte from public.agents where id = v_agent;
    if v_carte is not null and exists (
      select 1 from jsonb_array_elements(p_shifts) s where (s ->> 'day')::date > v_carte
    ) then
      raise exception 'Validation impossible : la carte professionnelle de cet agent expire avant la fin du planning.' using errcode = 'P0001';
    end if;
  end if;

  if v_id is null then
    if v_root is not null then
      perform pg_advisory_xact_lock(hashtext(v_root::text));
      select coalesce(max(version), 0) + 1 into v_version from public.plannings where coalesce(root_id, id) = v_root;
    end if;
    insert into public.plannings (agent_id, year, month, target_hours, root_id, version)
    values (v_agent, (p_planning ->> 'year')::int, (p_planning ->> 'month')::int, (p_planning ->> 'target_hours')::numeric, v_root, v_version)
    returning id into v_id;
  end if;

  update public.plannings set
    target_hours = (p_planning ->> 'target_hours')::numeric,
    total_minutes = coalesce((p_planning ->> 'total_minutes')::int, 0),
    status = v_status,
    rest_weekdays = array(select jsonb_array_elements_text(coalesce(p_planning -> 'rest_weekdays', '[]'))::int),
    unavailable_dates = array(select jsonb_array_elements_text(coalesce(p_planning -> 'unavailable_dates', '[]'))::date),
    line_ids = array(select jsonb_array_elements_text(coalesce(p_planning -> 'line_ids', '[]'))::uuid),
    edition_date = (p_planning ->> 'edition_date')::date,
    validated_at = (p_planning ->> 'validated_at')::timestamptz,
    updated_at = now()
  where id = v_id;
  if not found then
    raise exception 'Ce planning n''existe plus.' using errcode = 'P0001';
  end if;

  delete from public.shifts where planning_id = v_id;
  insert into public.shifts (planning_id, site_line_id, day, start_time, end_time, pause_minutes, kind, label, position)
  select v_id, (s ->> 'site_line_id')::uuid, (s ->> 'day')::date, (s ->> 'start_time')::time, (s ->> 'end_time')::time,
         coalesce((s ->> 'pause_minutes')::int, 0), coalesce(s ->> 'kind', 'normal'), nullif(trim(s ->> 'label'), ''), n::int
  from jsonb_array_elements(p_shifts) with ordinality as t (s, n);
  return v_id;
end $$;
revoke all on function public.save_planning(jsonb, jsonb) from public, anon;
grant execute on function public.save_planning(jsonb, jsonb) to authenticated;

-- Demandes reçues par les formulaires ----------------------------------------------------------------
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(), consent_at timestamptz not null default now(),
  status text not null default 'nouveau' check (status in ('nouveau', 'lu', 'traite')),
  notes text, replied_at timestamptz,
  nom text not null, societe text, email text not null, telephone text not null,
  prestation text not null, lieu text not null, date_debut date, date_fin date, message text not null
);
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(), consent_at timestamptz not null default now(),
  status text not null default 'nouveau' check (status in ('nouveau', 'lu', 'traite')),
  notes text, replied_at timestamptz,
  nom text not null, email text not null, message text not null
);
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(), consent_at timestamptz not null default now(),
  status text not null default 'nouveau' check (status in ('nouveau', 'lu', 'traite')),
  notes text, replied_at timestamptz,
  prenom text not null, nom text not null, email text not null, telephone text not null, ville text,
  poste text not null, carte_pro boolean, message text, cv_path text,
  dossier text check (dossier in ('emploi', 'stage'))
);

-- Paramètres : une seule ligne -------------------------------------------------------------------------
create table public.settings (
  id integer primary key default 1 check (id = 1),
  company_name text not null default 'Hysope Sécurité Privée',
  pdf_header_lines text[] not null,
  pdf_warning text not null, pdf_pause_note text not null, pdf_footer_line text not null,
  cnaps_number text not null, establishments jsonb not null default '[]', cnaps_notice text not null,
  reply_from_name text not null,
  retention_quotes_days integer not null default 1095 check (retention_quotes_days > 0),
  retention_contacts_days integer not null default 1095 check (retention_contacts_days > 0),
  retention_applications_days integer not null default 730 check (retention_applications_days > 0),
  updated_at timestamptz not null default now()
);
insert into public.settings (pdf_header_lines, pdf_warning, pdf_pause_note, pdf_footer_line, cnaps_number, cnaps_notice, reply_from_name)
values (
  array['HYSOPE SECURITE PRIVEE', '16 rue Jean-Baptiste de Lesseps', '10510 Maizières-la-Grande-Paroisse', '07 66 55 66 26', 'hysopesecuriteprivee@gmail.com'],
  'Toute modification du planning doit être validée par la direction.',
  'Pause de 1 h non comptée dans le temps de travail',
  'Hysope Sécurité Privée',
  'AUT-010-2123-06-25-20240938844',
  'L''autorisation d''exercice ne confère aucune prérogative de puissance publique à l''entreprise ou aux personnes qui en bénéficient.',
  'Hysope Sécurité Privée'
);

-- Sécurité ligne par ligne : tout pour les admins, rien pour les autres --------------------------------
alter table public.admins enable row level security;
create policy "Voir sa propre ligne" on public.admins for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

do $$
declare t text;
begin
  foreach t in array array['sites','site_lines','agents','restrictions','plannings','shifts','quotes','contacts','applications','settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "Admins seulement" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;
revoke insert, delete on public.settings from authenticated;

-- Le serveur du site n'a besoin que d'ajouter des demandes et de relire les paramètres.
grant select, insert, delete on public.quotes, public.contacts, public.applications to service_role;
grant select on public.settings to service_role;

-- CV : dossier privé, PDF de 5 Mo au plus ---------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cv', 'cv', false, 5242880, array['application/pdf']) on conflict (id) do nothing;
create policy "Admins : lire les CV" on storage.objects for select to authenticated using (bucket_id = 'cv' and (select public.is_admin()));
create policy "Admins : supprimer les CV" on storage.objects for delete to authenticated using (bucket_id = 'cv' and (select public.is_admin()));
