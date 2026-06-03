// Fonte única das medidas oficiais do campo da Classe 3 (do "Regulamento de
// Provas de Obediência para as Classes 1, 2 e 3"). Análogo a `obedience.ts`
// para a pontuação. Distâncias em metros.
//
// Ringue: mínimo 20×30 m (interior, Classes 2/3); preferencial 25×40 m
// (exterior). Usamos 25×40 para o diagrama caber à escala (o envio de 25 m da
// box, com margem de 5 m, não cabe em 20×30 nem na diagonal).

export const RINGUE = { largura: 25, comprimento: 40, margem: 5 } as const;

/** Cor da Classe 3 (vermelho). Nesta fase o diagrama é só C3. */
export const COR_C3 = "#dc2626";

/** Lado da box (m) — envio ao quadrado (3.6). */
export const LADO_BOX = 3;

export type TipoCampoC3 =
  | "posicoes"
  | "recall"
  | "box"
  | "direcional"
  | "cones"
  | "discriminacao"
  | "controlo";

export interface ExercicioCampoC3 {
  exercicio: string; // "3.6"
  nome: string;
  tipo: TipoCampoC3;
  /** Distância principal do envio/percurso (m), a partir da partida. */
  distancia: number;
  /** 3.4: nº de marcas igualmente espaçadas ao longo do percurso. */
  marcas?: number;
  /** 3.5: 2 paragens, a `separacao` m uma da outra. */
  paragens?: { separacao: number };
  /** 3.6: círculo (Ø2·raio) a `distancia` da box, a 90° do eixo de envio. */
  circulo?: { raio: number; distancia: number };
  /** 3.7: 2 objetos a ±`offset` (perpendicular ao eixo), junto ao marcador. */
  objetosLaterais?: { offset: number };
}

// Exercícios C3 com componente de campo, com as medidas oficiais confirmadas.
export const EXERCICIOS_CAMPO_C3: ExercicioCampoC3[] = [
  {
    exercicio: "3.4",
    nome: "Posições em andamento",
    tipo: "posicoes",
    distancia: 25,
    marcas: 3,
  },
  {
    exercicio: "3.5",
    nome: "Chamada com paragem (interrompida)",
    tipo: "recall",
    distancia: 30,
    paragens: { separacao: 10 },
  },
  {
    exercicio: "3.6",
    nome: "Enviar em frente (box 3×3)",
    tipo: "box",
    distancia: 25,
    circulo: { raio: 2, distancia: 10 },
  },
  {
    exercicio: "3.7",
    nome: "Cobro com direções",
    tipo: "direcional",
    distancia: 23,
    objetosLaterais: { offset: 5 },
  },
  {
    exercicio: "3.8",
    nome: "Envio aos cones / barril",
    tipo: "cones",
    distancia: 15,
  },
  {
    exercicio: "3.9",
    nome: "Cobro com discriminação olfativa",
    tipo: "discriminacao",
    distancia: 10,
  },
  {
    exercicio: "3.10",
    nome: "Controlo à distância",
    tipo: "controlo",
    distancia: 15,
  },
];
