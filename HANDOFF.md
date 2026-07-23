# Handoff — Cardápio Digital ADOLETA

Documento de continuidade para retomar o projeto em outra conversa.
**Trabalhe SEMPRE nesta pasta:**
`C:\Users\pedro\OneDrive\CLIENTES\2 - STANDBY\ADOLETA\CARDAPIO-DIGITAL\cardapio-digital-adoleta`

> ⚠️ Havia uma cópia antiga em `C:\Users\pedro\OneDrive\PROJETOS\manychat` (pasta onde o código nasceu por engano). Ela já foi limpa do código — sobraram só `.next` e `node_modules` travados por um processo. **Ignore a pasta manychat.**

---

## O que é
Cardápio digital + painel administrativo. Feito para o cliente **ADOLETA**.

**Front público (`/`)**
- Banner slider (auto-avanço, setas, swipe) com imagens cadastradas no painel
- Barra de categorias horizontal com drag-to-scroll; clicar rola a página até a categoria
- Itens agrupados por categoria: imagem, nome, preço (R$), descrição

**Painel (`/admin`)** — protegido por senha
- Produtos: listar / criar / editar / excluir (com upload de imagem)
- Categorias: criar / renomear+reordenar / excluir
- Banners: criar (upload) / ativar-desativar / excluir

## Stack
- **Next.js 16.2.11** (App Router, Turbopack) + **React 19.2.4** + **TypeScript**
- **Tailwind CSS v4**
- **Supabase** (Postgres + Storage) — leituras via anon key, escritas via service_role (server-only)
- Deploy pretendido: **Vercel**
- ⚠️ AGENTS.md do projeto avisa: esta versão do Next tem breaking changes — ler `node_modules/next/dist/docs/` antes de codar. Usa Server Actions (`"use server"`) + `revalidatePath`.

## Estrutura
```
app/
  page.tsx                 cardápio público (Server Component, dynamic)
  layout.tsx               metadata pt-BR
  globals.css              tema (cores do cardápio)
  admin/
    login/page.tsx         tela de login (useActionState)
    page.tsx               dashboard (produtos, categorias, banners)
    products/new/page.tsx  criar item
    products/[id]/page.tsx editar item
    actions.ts             Server Actions: CRUD + upload de imagem + login/logout
components/
  BannerSlider.tsx  CategoryNav.tsx  ProductCard.tsx
  admin/ ProductForm.tsx  SubmitButton.tsx  DeleteButton.tsx
lib/
  supabase.ts   getPublicClient() [anon] e getAdminClient() [service_role]
  data.ts       leituras do cardápio (getBanners, getCategories, getMenu...)
  auth.ts       sessão do painel (cookie httpOnly derivado de ADMIN_PASSWORD)
  types.ts  format.ts
supabase/schema.sql        schema do banco (referência; já aplicado no projeto)
next.config.ts             images.remotePatterns p/ **.supabase.co + turbopack.root
```

## Supabase (projeto em uso)
- **Conta/e-mail:** conta "nova" conectada (a antiga era `blockticket@pedroriquelme.com.br` / org `blockticket` — NÃO é essa).
- **Projeto:** `adoleta Project`
- **ref:** `eyrtyanewibxundkcjns`  ·  região `sa-east-1`
- **URL:** `https://eyrtyanewibxundkcjns.supabase.co`
- **Dashboard API:** https://supabase.com/dashboard/project/eyrtyanewibxundkcjns/settings/api
- **Já aplicado no banco:** tabelas `categories`, `products`, `banners`; RLS de leitura pública; bucket público de imagens `menu` + policy de leitura. (SQL em `supabase/schema.sql`.)

## Variáveis de ambiente (`.env.local` e Vercel)
```
NEXT_PUBLIC_SUPABASE_URL=https://eyrtyanewibxundkcjns.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5cnR5YW5ld2lieHVuZGtjam5zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3NjYzODAsImV4cCI6MjEwMDM0MjM4MH0.h8n4MmtdT7PC8W7XYKSpKi5qRTrFt0APgSKCH0sIVn0
SUPABASE_SERVICE_ROLE_KEY=<secreta — pegar no dashboard API do projeto>
ADMIN_PASSWORD=<senha do painel /admin>
```
- `.env.local` local: URL + anon key já preenchidas; **falta** preencher `SUPABASE_SERVICE_ROLE_KEY` e `ADMIN_PASSWORD`.
- Nunca usar prefixo `NEXT_PUBLIC_` na service_role nem na senha.

## Git / Deploy
- Repo GitHub: `https://github.com/pedroriquelme03/cardapio-digital-adoleta.git` (remote `origin` já configurado nesta pasta).
- Vercel: domínio `cardapio-digital-adoleta.vercel.app`.

## Status
- ✅ App completo, `npm install` feito nesta pasta, `npm run build` passando localmente.
- ✅ Banco Supabase configurado.
- ✅ Variáveis na Vercel: URL, ANON_KEY e SERVICE_ROLE_KEY adicionadas (Production+Preview).
- ⏳ Faltando: `ADMIN_PASSWORD` na Vercel (só 3 das 4 variáveis estavam cadastradas no print).
- ⏳ `.env.local` local: falta service_role + ADMIN_PASSWORD.

## 🐛 PROBLEMA ABERTO — Vercel retorna 404 NOT_FOUND
Sintoma: build na Vercel "deu certo", mas `cardapio-digital-adoleta.vercel.app` mostra a
**página de erro 404 da própria Vercel** (ex.: `Code: NOT_FOUND`, `ID: gru1::...`) e o
console mostra `Failed to load resource: 404`.

Como é o 404 **da plataforma Vercel** (não o not-found do Next), investigar nesta ordem:
1. **Root Directory** (Vercel → Settings → General → Root Directory): se o projeto Next
   NÃO está na raiz do repositório GitHub, apontar para a subpasta correta. Se o conteúdo
   desta pasta foi enviado para a raiz do repo, deixar em branco.
2. **Deployment de produção**: Vercel → Deployments — confirmar que o último build está
   como **Production** e "Current"/aliased ao domínio (um deploy só de Preview deixa o
   domínio de produção sem nada → 404).
3. **O que foi realmente enviado ao GitHub**: conferir se o commit/push contém os arquivos
   do projeto na estrutura esperada (`git log`, e olhar o repo no GitHub). Se o push não
   ocorreu ou subiu vazio/aninhado, a Vercel constrói mas não serve as rotas.
4. **Framework Preset**: confirmar que a Vercel detectou **Next.js** (não "Other").
5. Após ajustar qualquer item acima ou adicionar `ADMIN_PASSWORD`, fazer **Redeploy**.

## Próximos passos sugeridos
1. Resolver o 404 (checklist acima) — provável causa: Root Directory / deploy de produção.
2. Adicionar `ADMIN_PASSWORD` na Vercel e `.env.local` local.
3. Preencher `SUPABASE_SERVICE_ROLE_KEY` no `.env.local` local para testar o painel localmente.
4. Testar: cadastrar categoria → produtos → banners em `/admin`; ver o cardápio em `/`.
```

## Rodar localmente
```bash
npm install
npm run dev
# cardápio: http://localhost:3000   painel: http://localhost:3000/admin
```
