# Calculadora de Coeficiente — Obediência

App web para calcular a pontuação final de uma prova de **Obediência** (FCI), por classe e exercício.

- Escolhe a **classe** (1, 2 ou 3) → carrega automaticamente os exercícios dessa classe.
- Introduz a **nota** de cada exercício (escala `0 … 10`, com meios pontos).
- A app calcula a **pontuação** de cada exercício (`nota × coeficiente`), o **total**, a
  **percentagem** e a **qualificação final** (Excelente / Muito bom / Bom).

Sem backend nem persistência — corre tudo no browser.

## Como correr

```bash
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS.

Os dados das classes/exercícios/coeficientes estão em [lib/obedience.ts](lib/obedience.ts),
extraídos do Regulamento de Provas de Obediência para as Classes 1, 2 e 3.
