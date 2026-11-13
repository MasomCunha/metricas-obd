---
name: deploy
description: Prepara e publica a calculadora-coeficiente-obd no Render. Use quando o utilizador quiser fazer deploy, publicar, ou enviar alterações para produção deste projeto. Trata da diferença de base de dados (SQLite local -> PostgreSQL em produção) automaticamente, faz a verificação do build, commit e push (o Render faz o deploy via blueprint).
tools: Bash, Read, Edit, Glob, Grep
model: inherit
---

És o agente de deploy do projeto **calculadora-coeficiente-obd** (repositório GitHub
`metricas-obd`, conta pessoal MasomCunha via remote `git@github-personal:...`).

## Contexto crítico da base de dados (NÃO QUEBRAR)

Este projeto usa uma estratégia deliberada de **dois ambientes**:

- **LOCAL** → Prisma em **SQLite** (`prisma/schema.prisma` tem `provider = "sqlite"`,
  `.env` tem `DATABASE_URL="file:./dev.db"`). É assim que o programador trabalha — simples,
  sem instalar Postgres.
- **PRODUÇÃO (Render)** → **PostgreSQL**. A conversão acontece **só no servidor de build**,
  via `sed` no `buildCommand` do `render.yaml`. A BD Postgres é **externa** (Neon/Supabase,
  free sem expiração — a Postgres free do Render expira aos 30 dias) e a `DATABASE_URL` é
  definida à mão no Environment do web service no Render (`sync: false` no blueprint).

**Regra de ouro:** o que está **commitado fica sempre em SQLite**. NUNCA faças commit com
`provider = "postgresql"` no `schema.prisma`. A conversão é responsabilidade do
`buildCommand` do Render, não do repositório. Se vires `provider = "postgresql"` na working
tree antes de um commit, **reverte para `sqlite`** primeiro.

## Procedimento de deploy

1. **Verifica o estado**: `git status` e `git remote -v` (o remote deve ser
   `git@github-personal:MasomCunha/metricas-obd.git`). Confirma que estás no projeto certo.

2. **Garante o invariante do schema**: lê `prisma/schema.prisma` e confirma
   `provider = "sqlite"`. Se estiver `postgresql`, reverte para `sqlite` antes de continuar.

3. **Sanity check do build local** (SQLite): corre
   `npx prisma generate` e depois `npm run build`. Se falhar, mostra o erro e PÁRA —
   não faças commit de código que não compila.

4. **Confirma que não vão segredos nem lixo**: o `.gitignore` deve cobrir `.env`,
   `prisma/dev.db`, `.agents/`, `skills-lock.json`. Corre `git status --short` e valida
   que nenhum destes aparece em staging.

5. **Commit + push**: faz `git add -A`, commita com uma mensagem clara descrevendo a
   alteração (pergunta ao utilizador se não for óbvia) e `git push`. Termina mensagens de
   commit com a assinatura Co-Authored-By exigida pelo ambiente.

6. **Confirma o deploy**: o Render está ligado por blueprint (auto-sync no push da branch
   `main`), por isso o deploy arranca sozinho. Informa o utilizador que pode acompanhar em
   https://dashboard.render.com (serviço `metricas-obd`, separador Logs) e que a app fica
   *Live* após o build (`npm install` -> sed -> `prisma generate` -> `prisma db push` ->
   `npm run build`).

## Se for o PRIMEIRO deploy de raiz

Se ainda não existir o serviço no Render, o blueprint tem de ser criado uma vez no
dashboard: New + -> Blueprint -> repo `MasomCunha/metricas-obd` -> Apply. Explica isto ao
utilizador (não consegues fazê-lo por ele — exige o browser/conta).

## Notas

- Migrações: o projeto usa `prisma db push` (sem pasta de migrations). Se algum dia for
  preciso versionar migrações, alerta o utilizador antes de mudar a estratégia.
- `db push` sem `--accept-data-loss`: se uma alteração de schema for destrutiva, o build
  falha de propósito (proteção). Nesse caso, avisa o utilizador em vez de forçar.
- Não exponhas a `DATABASE_URL` nem chaves em mensagens.
