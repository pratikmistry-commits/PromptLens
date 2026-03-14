create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  prompt_text text not null,
  token_count integer not null check (token_count >= 0),
  model text not null,
  estimated_cost numeric(12, 6) not null,
  created_at timestamptz not null default now()
);

create table if not exists public.optimizations (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  original_prompt text not null,
  optimized_prompt text not null,
  tokens_before integer not null check (tokens_before >= 0),
  tokens_after integer not null check (tokens_after >= 0),
  cost_saved numeric(12, 6) not null default 0,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.users(id, email)
  values (new.id, coalesce(new.email, ''))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert or update on auth.users
for each row execute procedure public.handle_new_user();

alter table public.users enable row level security;
alter table public.prompts enable row level security;
alter table public.optimizations enable row level security;

create policy "Users can read own profile"
on public.users
for select
using (auth.uid() = id);

create policy "Users can insert own profile"
on public.users
for insert
with check (auth.uid() = id);

create policy "Users can update own profile"
on public.users
for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users can manage own prompts"
on public.prompts
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can view own optimizations"
on public.optimizations
for select
using (
  exists (
    select 1
    from public.prompts p
    where p.id = prompt_id and p.user_id = auth.uid()
  )
);

create policy "Users can insert own optimizations"
on public.optimizations
for insert
with check (
  exists (
    select 1
    from public.prompts p
    where p.id = prompt_id and p.user_id = auth.uid()
  )
);

create policy "Users can update own optimizations"
on public.optimizations
for update
using (
  exists (
    select 1
    from public.prompts p
    where p.id = prompt_id and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.prompts p
    where p.id = prompt_id and p.user_id = auth.uid()
  )
);
