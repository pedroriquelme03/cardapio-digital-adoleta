# Cardápio Digital

Cardápio digital com painel administrativo, feito em **Next.js 16 + TypeScript + Tailwind**, banco de dados no **Supabase** e deploy na **Vercel**.

## Funcionalidades

**Cardápio público (`/`)**
- Banner slider com auto-avanço, setas, indicadores e swipe (imagens cadastradas no painel)
- Barra de categorias horizontal — arrasta para o lado e, ao clicar, rola a página até a categoria
- Categoria em destaque conforme você rola a página
- Itens com imagem, nome, preço e descrição

**Painel administrativo (`/admin`)**
- Login por senha
- Produtos: listar, criar, editar e excluir (com upload de imagem)
- Categorias: criar, renomear/reordenar e excluir
- Banners: criar (upload de imagem), ativar/desativar e excluir

## 1. Criar o projeto no Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No painel do Supabase, vá em **SQL Editor → New query**, cole todo o conteúdo de
   [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
   Isso cria as tabelas (`banners`, `categories`, `products`), as políticas de leitura
   pública (RLS) e o bucket público de imagens `menu`.

## 2. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha (valores em **Project Settings → API**):

```bash
cp .env.example .env.local
```

| Variável | Onde encontrar |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → `anon` / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → `service_role` (secreta, **só no servidor**) |
| `ADMIN_PASSWORD` | senha que você escolher para entrar no painel `/admin` |

> A `service_role` ignora o RLS e é usada apenas nas Server Actions do painel para
> gravar dados e subir imagens. Ela nunca é enviada ao navegador.

## 3. Rodar localmente

```bash
npm install
npm run dev
```

- Cardápio: [http://localhost:3000](http://localhost:3000)
- Painel: [http://localhost:3000/admin](http://localhost:3000/admin)

Comece pelo painel: cadastre uma **categoria**, depois **produtos** e, se quiser, **banners**.

## 4. Deploy na Vercel

1. Suba o projeto para um repositório Git (GitHub/GitLab/Bitbucket).
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório.
3. Em **Environment Variables**, cadastre as mesmas 4 variáveis do `.env.local`.
4. **Deploy**. A Vercel detecta o Next.js automaticamente.

## Estrutura

```
app/
  page.tsx                cardápio público (Server Component)
  admin/
    login/page.tsx        tela de login
    page.tsx              dashboard (produtos, categorias, banners)
    products/new          criar item
    products/[id]         editar item
    actions.ts            Server Actions (CRUD + upload + auth)
components/               BannerSlider, CategoryNav, ProductCard, forms do admin
lib/
  supabase.ts            clients público (anon) e admin (service_role)
  data.ts                leituras do cardápio
  auth.ts                sessão do painel (cookie)
  types.ts / format.ts
supabase/schema.sql      schema do banco + storage
```
