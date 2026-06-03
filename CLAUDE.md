# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O que é

**App de gestão de provas de Obediência** (FCI). Há uma camada de **várias provas**; cada prova tem
os seus juízes, participantes, pontuações e campo da Classe 3. Por cima, uma vista de **resultados
finais agregados entre provas**.

Estrutura de rotas:

- **`/`** — lista de provas (criar / abrir / apagar).
- **`/binomios`** — registo partilhado de **binómios** (cão + dono + classe). São estes que se inscrevem
  em cada prova; a agregação entre provas usa este registo (mesmo `id` = mesmo binómio).
- **`/provas/[id]`** — dashboard de uma prova, com 4 separadores:
  1. **Participantes** — nº de juízes (1–4) + nomes; inscrever binómios do registo.
  2. **Pontuações** — notas de cada exercício por juiz, por participante.
  3. **Resultados** — classificação desta prova por classe + **export `.xlsx`**.
  4. **Campo C3** — diagrama visual do ringue (editor SVG arrastável).
- **`/resultados`** — classificação **final** por binómio (média dos totais entre provas) + gráfico de
  barras com 2 vistas (por binómio · comparar provas) + export `.xlsx`.

App **full-stack client+server** (Next.js App Router): Server Components carregam dados via Prisma,
Server Actions escrevem. **Persistência real** com **Prisma + SQLite** (ficheiro `prisma/dev.db`). O
esquema é portável: trocar para Postgres = mudar `provider`/`DATABASE_URL` e correr `migrate dev`.

## Comandos

```bash
npm install                       # instalar dependências
npx prisma migrate dev            # aplicar migrações e gerar o cliente (cria prisma/dev.db)
npx prisma studio                 # inspecionar a base de dados no browser
npm run dev                       # servidor de desenvolvimento (http://localhost:3000)
npm run build                     # build de produção
npm start                         # servir o build
npx tsc --noEmit                  # verificação de tipos
```

`DATABASE_URL` está em `.env` (`file:./dev.db`). **Prisma fixado na v6** (a v7 deixou de aceitar `url`
no schema e exige `prisma.config.ts` + driver adapters).

## Arquitetura

### Domínio (lógica pura — sem regras de pontuação na UI)

- **`lib/obedience.ts`** — fonte única de verdade das **regras de domínio**. Três classes com exercícios
  e coeficientes (do "Regulamento de Provas de Obediência para as Classes 1, 2 e 3"), escala de notas
  (`NOTAS`), nº máximo de juízes (`MAX_JUIZES`) e funções (`pontuacaoMaxima`, `qualificacaoFinal`,
  `formatarNota`, `media`, `pontosExercicio`, `resultadoParticipante`). Os dados de classe são
  **estáticos** (regulamento) — não vão para a base de dados.
- **`lib/agregacao.ts`** — agregação **entre provas** (puro): `notasParaMapa` (converte `Nota[]`
  relacionais no mapa `numero → uma nota por juiz`, indexado pela `ordem` do juiz), `mediaFinal`
  (média dos totais), `mediaPorExercicio` (média por exercício entre vários mapas).
- **`lib/campo-regulamento.ts`** — fonte das **medidas oficiais do campo** (dimensões do ringue 25×40 m,
  margem 5 m, cores por classe, e as estações de envio com a distância por classe: quadrado 15/23/25 m,
  cones 10/15/15 m, círculo C3 r 2 m @10 m).
- **`lib/prova-types.ts`** — tipos auxiliares (`ClasseId`) e o modelo do **campo gerado** (`CampoGerado`,
  `EstacaoGerada`, `MarcadorGerado` — coordenadas em metros).
- **`lib/prova-dados.ts`** — formas serializáveis passadas do server para o `ProvaDashboard`.

### Persistência (Prisma / SQLite)

- **`prisma/schema.prisma`** — modelos `Binomio`, `Prova`, `Juiz`, `Inscricao` (binómio numa prova =
  "participante"), `Nota` (uma linha por inscrição/exercício/juiz). `classe` é `String`; o layout do
  Campo C3 é guardado como **String JSON** em `Prova.campoC3` (portável SQLite↔Postgres).
- **`lib/prisma.ts`** — singleton do `PrismaClient`.
- **`app/provas/actions.ts`** / **`app/binomios/actions.ts`** — **Server Actions** (`"use server"`) que
  escrevem via Prisma e fazem `revalidatePath`. Mudar o nº de juízes cria/remove `Juiz` por `ordem`
  (a cascata apaga as notas órfãs); `setNota` faz upsert/delete.

### UI / rotas

- **`app/page.tsx`** (lista de provas), **`app/binomios/page.tsx`**, **`app/provas/[id]/page.tsx`**,
  **`app/resultados/page.tsx`** — Server Components que carregam dados e passam a componentes client.
- **`components/prova/prova-dashboard.tsx`** — client; `<Tabs>` com os 4 separadores
  (`tab-participantes/pontuacoes/resultados/campo-c3`) + `exercicios-grid.tsx` (grelha reutilizável).
  Padrão de gravação: selects/drag-end chamam a action diretamente (com `useTransition`); campos de
  texto gravam `onBlur`.
- **`components/binomios/*`**, **`components/provas/*`**, **`components/resultados/resultados-view.tsx`**
  (tabela final + gráficos **Recharts**, 2 vistas).
- **`lib/export-xlsx.ts`** — `exportarProva` (uma folha por classe) e `exportarFinais` (classificação
  agregada), via SheetJS/`xlsx`.
- **`lib/campo-c3.ts`** — `gerarCampo()`: **gerador automático** do diagrama do ringue. Coloca cada
  estação numa posição/orientação aleatória (inclui diagonal) que cabe na margem, com as distâncias
  oficiais por classe. O separador **Campo C3** (`tab-campo-c3.tsx`) renderiza um SVG **à escala e não
  editável** (pontos azul/laranja/vermelho por classe + distâncias), com botão "Gerar campo"; o resultado
  é persistido em `Prova.campoC3` (JSON).
- **`components/ui/*`** — componentes ao estilo shadcn (Button, Input, Card, Tabs, Select, Table, Label,
  Badge) + `lib/utils.ts` (`cn`).
- **`app/globals.css`** / **`tailwind.config.ts`** — Tailwind com variáveis de tema (CSS HSL vars).

## Regras de domínio (não alterar sem confirmar com o regulamento)

- Pode haver **1 a 4 juízes**. A nota de um exercício é a **média das notas dos juízes** (das que
  estiverem preenchidas).
- Pontuação de um exercício = `média dos juízes × coeficiente`.
- Notas válidas (por juiz): `0, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10` (meios pontos = "½" na UI).
- Cada classe soma coeficiente total **32** → máximo **320 pontos**.
- Qualificação final por percentagem do máximo: **Excelente ≥ 80%**, **Muito bom ≥ 70%**,
  **Bom ≥ 60%**, abaixo disso "Sem qualificação".

## Stack

Next.js (App Router, Server Components + Server Actions) + TypeScript + Tailwind CSS. **Prisma 6 +
SQLite** (persistência). `recharts` (gráficos), `xlsx`/SheetJS (exportação).
