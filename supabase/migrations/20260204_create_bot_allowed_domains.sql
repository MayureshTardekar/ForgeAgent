create table if not exists public.bot_allowed_domains (
    id uuid default gen_random_uuid() primary key,
    bot_id uuid not null references public.bots(id) on delete cascade,
    domain text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS
alter table public.bot_allowed_domains enable row level security;

drop policy if exists "Users can view domains for their bots" on public.bot_allowed_domains;
create policy "Users can view domains for their bots"
on public.bot_allowed_domains for select
using (
    exists (
        select 1 from public.bots
        where bots.id = bot_allowed_domains.bot_id
        and bots.user_id = auth.uid()
    )
);

drop policy if exists "Users can insert domains for their bots" on public.bot_allowed_domains;
create policy "Users can insert domains for their bots"
on public.bot_allowed_domains for insert
with check (
    exists (
        select 1 from public.bots
        where bots.id = bot_allowed_domains.bot_id
        and bots.user_id = auth.uid()
    )
);

drop policy if exists "Users can delete domains for their bots" on public.bot_allowed_domains;
create policy "Users can delete domains for their bots"
on public.bot_allowed_domains for delete
using (
    exists (
        select 1 from public.bots
        where bots.id = bot_allowed_domains.bot_id
        and bots.user_id = auth.uid()
    )
);
