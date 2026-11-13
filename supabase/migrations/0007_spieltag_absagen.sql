-- Ein geplanter Spieltag kann abgesagt werden. Er bleibt sichtbar, mit Banner „Abgesagt“.
alter table public.spieltage
  add column if not exists abgesagt boolean not null default false;
