-- Base des sorties (DEC-26). À coller une fois dans Supabase > SQL Editor.
-- Les colonnes gardent les noms du type Sortie (scripts/sorties.ts) : pas de conversion côté code.

create table public.sorties (
  id text primary key,
  source text not null,
  titre text not null,
  description text,
  date date not null,
  debut text,
  fin text,
  lieu text,
  adresse text,
  ville text,
  lat double precision not null,
  lon double precision not null,
  "ageMin" int,
  "ageMax" int,
  pilule text,
  type text,
  gratuit boolean,
  prix text,
  reservation boolean,
  complet boolean,
  image text,
  "lienSource" text,
  "lienOrganisateur" text,
  "accesFauteuil" boolean,
  -- Ce que le script de la nuit ne touche jamais : le statut et l'âge corrigé à la main.
  statut text not null default 'actif' check (statut in ('actif', 'inactif')),
  corrige jsonb, -- { "ageMin"?: int|null, "ageMax"?: int|null } ; une clé absente = pas de correction
  "vuLe" timestamptz not null default now() -- dernier passage du script où la source donnait la sortie
);

create index sorties_date on public.sorties (date);

alter table public.sorties enable row level security;

-- Tout le monde lit les sorties actives ; la gérante lit aussi les inactives, pour les réactiver.
create policy "lire" on public.sorties for select to anon, authenticated
  using (statut = 'actif' or auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee');

-- Seule la gérante modifie, et seulement le statut et la correction. Son identifiant de compte, pas son e-mail
-- (le dépôt est public). Les inscriptions sont aussi fermées (Authentication > Sign In / Providers).
create policy "corriger" on public.sorties for update to authenticated
  using (auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee')
  with check (auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee');

grant select on public.sorties to anon, authenticated;
grant update (statut, corrige) on public.sorties to authenticated;
-- Le script de la nuit écrit avec la clé secrète : elle passe outre ces règles, mais il lui faut les droits sur la table.
grant all on public.sorties to service_role;

-- Captures envoyées depuis l'appli (DEC-28) : stockage « captures », tables captures et envois,
-- règles de la gérante et du compte robot. Le détail est dans supabase/2026-12-05-captures.sql.

-- Lieux ouverts sans programmation et horaires saisis à la main (DEC-38, DEC-40) : table lieux.
-- Le détail est dans supabase/2026-12-08-lieux.sql.
