-- Chạy toàn bộ file này trong Supabase Dashboard > SQL Editor (chạy lại nhiều lần được).

create table if not exists public.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  slot text not null unique check (slot in ('p1','p2'))
);

create table if not exists public.items (
  kind text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  hidden_from text check (hidden_from in ('p1','p2')),  -- người KHÔNG được thấy (giữ bất ngờ)
  visible_from timestamptz,                             -- thư hẹn ngày mở
  deleted boolean not null default false,
  owner uuid not null default auth.uid(),
  updated_at timestamptz not null default now(),
  primary key (kind, id),
  check (pg_column_size(data) < 8000)
);

create or replace function public.my_slot() returns text
language sql stable security definer set search_path = public as
$$ select slot from public.members where user_id = auth.uid() $$;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.members where user_id = auth.uid()) $$;

create or replace function public.items_touch() returns trigger
language plpgsql as $$
begin
  new.owner := old.owner;   -- không ai đổi được chủ của bản ghi
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items for each row execute function public.items_touch();

alter table public.members enable row level security;
alter table public.items enable row level security;

revoke all on public.members, public.items from anon, authenticated;
grant select on public.members to authenticated;
grant select, insert, update on public.items to authenticated;  -- xóa mềm, không cần DELETE

drop policy if exists members_self on public.members;
create policy members_self on public.members for select to authenticated using (user_id = auth.uid());

drop policy if exists items_select on public.items;
create policy items_select on public.items for select to authenticated using (
  public.is_member()
  and (hidden_from is null or hidden_from <> public.my_slot())
  and (visible_from is null or visible_from <= now() or owner = auth.uid())
);
drop policy if exists items_insert on public.items;
create policy items_insert on public.items for insert to authenticated with check (public.is_member());
drop policy if exists items_update on public.items;
create policy items_update on public.items for update to authenticated
  using (public.is_member()) with check (public.is_member());

-- Kho ảnh riêng tư
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 3145728, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists photos_members on storage.objects;
create policy photos_members on storage.objects for all to authenticated
  using (bucket_id = 'photos' and public.is_member())
  with check (bucket_id = 'photos' and public.is_member());

-- Realtime
do $$ begin
  alter publication supabase_realtime add table public.items;
exception when duplicate_object then null;
end $$;

-- ===== SAU KHI TẠO 2 TÀI KHOẢN trong Authentication > Users, sửa email rồi chạy 2 lệnh này =====
-- insert into public.members (user_id, slot) select id, 'p1' from auth.users where email = 'email-cua-anh@example.com';
-- insert into public.members (user_id, slot) select id, 'p2' from auth.users where email = 'email-cua-chi@example.com';
