-- ============================================================
-- Cardápio Digital — Schema do banco de dados (Supabase / Postgres)
-- Rode este arquivo no Supabase: Dashboard > SQL Editor > New query
-- ============================================================

-- Extensão para gerar UUIDs
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- Tabelas
-- ------------------------------------------------------------

-- Banners do slider da home
create table if not exists public.banners (
  id         uuid primary key default gen_random_uuid(),
  image_url  text not null,
  title      text,
  link       text,
  position   int  not null default 0,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

-- Categorias do cardápio
create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  position   int  not null default 0,
  created_at timestamptz not null default now()
);

-- Itens/produtos do cardápio
create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete cascade,
  name        text not null,
  description text,
  price       numeric(10,2) not null default 0,
  image_url   text,
  position    int not null default 0,
  available   boolean not null default true,
  created_at  timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products (category_id);

-- Itens do rodapé (contato, endereço, redes etc.)
-- Observação: o app atual persiste o rodapé em Storage (menu/settings/footer.json).
-- Esta tabela fica como referência caso migre para Postgres no futuro.
create table if not exists public.footer_items (
  id         uuid primary key default gen_random_uuid(),
  label      text,
  content    text not null,
  link       text,
  position   int  not null default 0,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Row Level Security (RLS)
-- Leitura pública (cardápio). Escrita só pelo service_role (painel admin),
-- que ignora RLS — por isso não criamos policies de escrita.
-- ------------------------------------------------------------

alter table public.banners       enable row level security;
alter table public.categories    enable row level security;
alter table public.products      enable row level security;
alter table public.footer_items  enable row level security;

drop policy if exists "public read banners"       on public.banners;
drop policy if exists "public read categories"    on public.categories;
drop policy if exists "public read products"      on public.products;
drop policy if exists "public read footer_items"  on public.footer_items;

create policy "public read banners"       on public.banners       for select using (true);
create policy "public read categories"    on public.categories    for select using (true);
create policy "public read products"      on public.products      for select using (true);
create policy "public read footer_items"  on public.footer_items  for select using (true);

-- ------------------------------------------------------------
-- Storage: bucket público para imagens (banners e produtos)
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('menu', 'menu', true)
on conflict (id) do nothing;

-- Leitura pública das imagens do bucket "menu"
drop policy if exists "public read menu images" on storage.objects;
create policy "public read menu images"
  on storage.objects for select
  using (bucket_id = 'menu');

-- Upload/edição de imagens é feito pelo servidor com o service_role,
-- que ignora RLS. Não são necessárias policies de insert/update aqui.
