create extension if not exists vector schema public;

create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text,
    full_name text,
    avatar_url text,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

create table public.bots (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users on delete cascade not null,
    name text not null,
    template_type text not null,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

create table public.bot_configs (
    bot_id uuid references public.bots on delete cascade primary key,
    personality text,
    primary_color text,
    welcome_message text,
    quick_replies jsonb,
    cta_button_label text,
    cta_button_url text
);

create table public.documents (
    id uuid default gen_random_uuid() primary key,
    bot_id uuid references public.bots on delete cascade not null,
    file_path text not null,
    filename text not null,
    status text default 'pending',
    created_at timestamp with time zone default timezone('utc'::text, now())
);

create table public.embeddings (
    id uuid default gen_random_uuid() primary key,
    document_id uuid references public.documents on delete cascade not null,
    content text not null,
    embedding vector(768),
    metadata jsonb
);

create table public.conversations (
    id uuid default gen_random_uuid() primary key,
    bot_id uuid references public.bots on delete cascade not null,
    visitor_id text,
    started_at timestamp with time zone default timezone('utc'::text, now())
);

create table public.messages (
    id uuid default gen_random_uuid() primary key,
    conversation_id uuid references public.conversations on delete cascade not null,
    role text not null,
    content text not null,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

create table public.human_handoffs (
    id uuid default gen_random_uuid() primary key,
    conversation_id uuid references public.conversations on delete cascade not null,
    reason text,
    status text default 'pending',
    created_at timestamp with time zone default timezone('utc'::text, now())
);

create table public.webhooks (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users on delete cascade not null,
    url text not null,
    events text[] not null,
    secret text,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

create table public.bot_actions (
    id uuid default gen_random_uuid() primary key,
    bot_id uuid references public.bots on delete cascade not null,
    name text not null,
    description text not null,
    api_url text not null,
    method text default 'GET',
    headers jsonb,
    params_schema jsonb not null,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now())
);

create table public.user_roles (
    id uuid references auth.users on delete cascade primary key,
    role text,
    created_at timestamp with time zone default timezone('utc'::text, now())
);
