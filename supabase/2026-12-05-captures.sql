-- Captures envoyées depuis l'appli (DEC-28). À coller une fois dans Supabase > SQL Editor,
-- APRÈS avoir créé le compte robot (Authentication > Users > Add user) et remplacé  713c2a3e-e26d-4296-9d87-8989212f468b par son identifiant (partout, 5 fois).
-- Gérante : 1aa73a0a-595a-4a09-9305-ee2209d284ee. Robot : la tâche planifiée qui lit les captures ; elle ne touche jamais aux sorties.

-- Le stockage des images, privé.
insert into storage.buckets (id, name, public) values ('captures', 'captures', false);

create policy "captures : la gérante" on storage.objects for all to authenticated
  using (bucket_id = 'captures' and auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee')
  with check (bucket_id = 'captures' and auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee');
create policy "captures : le robot lit" on storage.objects for select to authenticated
  using (bucket_id = 'captures' and auth.uid() = ' 713c2a3e-e26d-4296-9d87-8989212f468b');
create policy "captures : le robot supprime" on storage.objects for delete to authenticated
  using (bucket_id = 'captures' and auth.uid() = ' 713c2a3e-e26d-4296-9d87-8989212f468b');

-- Une ligne par capture : ce que la tâche en a fait.
create table public.captures (
  chemin text primary key, -- le nom du fichier dans le stockage « captures »
  "envoyeeLe" timestamptz not null default now(),
  etat text not null default 'en_attente'
    check (etat in ('en_attente', 'publiee', 'a_revoir', 'ecartee', 'illisible')),
  motif text, -- pourquoi à revoir, écartée ou illisible ; jamais le nom d'un compte de particulier
  "sortieIds" text[] not null default '{}' -- les sorties créées (id de la table sorties)
);
alter table public.captures enable row level security;

create policy "gérante" on public.captures for all to authenticated
  using (auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee')
  with check (auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee');
create policy "robot lit" on public.captures for select to authenticated using (auth.uid() = ' 713c2a3e-e26d-4296-9d87-8989212f468b');
create policy "robot note" on public.captures for update to authenticated
  using (auth.uid() = ' 713c2a3e-e26d-4296-9d87-8989212f468b') with check (auth.uid() = ' 713c2a3e-e26d-4296-9d87-8989212f468b');
grant select, insert, update, delete on public.captures to authenticated;

-- Une ligne par envoi : son ajout lance la tâche (webhook « lancer la tâche », réglé dans Database > Webhooks).
create table public.envois (
  id bigint generated always as identity primary key,
  "envoyeLe" timestamptz not null default now(),
  nb int not null
);
alter table public.envois enable row level security;
create policy "gérante" on public.envois for insert to authenticated
  with check (auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee');
grant insert on public.envois to authenticated;
