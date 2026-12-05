-- À coller une fois dans Supabase > SQL Editor : réserve lecture des masquées et modification à la gérante.
drop policy "lire" on public.sorties;
create policy "lire" on public.sorties for select to anon, authenticated
  using (statut = 'actif' or auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee');
drop policy "corriger" on public.sorties;
create policy "corriger" on public.sorties for update to authenticated
  using (auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee')
  with check (auth.uid() = '1aa73a0a-595a-4a09-9305-ee2209d284ee');
