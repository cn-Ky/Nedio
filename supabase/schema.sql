create table djs(id bigint generated always as identity primary key, name text not null, bio text, photo_url text);
create table shows(id bigint generated always as identity primary key, title text not null, day int not null check(day between 1 and 7), start_time time not null, end_time time not null, dj_id bigint references djs on delete set null);
create table plays(id bigint generated always as identity primary key, title text not null, artist text, created_at timestamptz default now());
create table messages(id bigint generated always as identity primary key, user_id uuid default auth.uid(), name text, kind text check(kind in('istek','mesaj')), body text not null check(length(body) between 1 and 500), created_at timestamptz default now());
create table listens(id uuid primary key default gen_random_uuid(), user_id uuid default auth.uid(), started_at timestamptz default now(), last_seen timestamptz default now());
alter table djs enable row level security; alter table shows enable row level security; alter table plays enable row level security; alter table messages enable row level security; alter table listens enable row level security;
create policy r on djs for select using(true);
create policy r on shows for select using(true);
create policy r on plays for select using(true);
create policy own_r on messages for select using(user_id=auth.uid());
create policy own_i on messages for insert with check(user_id=auth.uid());
create policy own on listens for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create function stats() returns json language sql security definer set search_path=public as $$
select json_build_object(
'Toplam dinleme',(select count(*) from listens),
'Farklı dinleyici',(select count(distinct user_id) from listens),
'Toplam dakika',(select coalesce(round(sum(extract(epoch from last_seen-started_at))/60),0) from listens),
'Çalınan şarkı',(select count(*) from plays),
'İstek ve mesaj',(select count(*) from messages),
'En çok çalınan',(select title from plays group by title order by count(*) desc limit 1)) $$;
revoke execute on function stats() from public, anon, authenticated;
