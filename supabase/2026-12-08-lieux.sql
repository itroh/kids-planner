-- Lieux ouverts sans programmation (DEC-38, DEC-40). À coller une fois dans Supabase > SQL Editor.
-- Les colonnes gardent les noms du type Lieu (scripts/lieux.ts) : pas de conversion côté code.
-- Gérante : 1aa73a0a-595a-4a09-9305-ee2209d284ee.

create table public.lieux (
  id text primary key,
  nom text not null,
  type text not null,
  adresse text,
  ville text,
  lat double precision not null,
  lon double precision not null,
  lien text,
  horaires jsonb not null default '{}', -- par date : [{ "debut", "fin" }] ; [] = fermé ; null = la source ne dit rien
  -- Ce que le script de la nuit ne touche jamais : les horaires saisis à la main, par jour de la semaine.
  "horairesManuels" jsonb, -- { "lundi": [{ "debut": "10:00", "fin": "18:00" }], "mardi": [], … } ; [] = fermé
  "vuLe" timestamptz not null default now() -- dernier passage du script où la source donnait le lieu
);

alter table public.lieux enable row level security;

create policy "lire" on public.lieux for select to anon, authenticated using (true);

-- Seule la gérante modifie, et seulement les horaires saisis à la main.
create policy "renseigner" on public.lieux for update to authenticated
  using (auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee')
  with check (auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee');

grant select on public.lieux to anon, authenticated;
grant update ("horairesManuels") on public.lieux to authenticated;
-- Le script de la nuit écrit avec la clé secrète : elle passe outre ces règles, mais il lui faut les droits sur la table.
grant all on public.lieux to service_role;
