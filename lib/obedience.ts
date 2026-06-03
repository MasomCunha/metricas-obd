// Dados extraídos do "Regulamento de Provas de Obediência para as Classes 1, 2 e 3"
// (secção "CLASSES, EXERCÍCIOS E COEFICIENTES"). A pontuação de cada exercício é
// nota × coeficiente; cada classe soma um coeficiente total de 32 → máximo 320 pontos.

export interface Exercicio {
  numero: number;
  nome: string;
  coeficiente: number;
}

export interface Classe {
  id: "1" | "2" | "3";
  nome: string;
  exercicios: Exercicio[];
}

export const CLASSES: Classe[] = [
  {
    id: "1",
    nome: "Classe 1",
    exercicios: [
      { numero: 1, nome: "Sentado em grupo durante 1 minuto, com os condutores à vista", coeficiente: 3 },
      { numero: 2, nome: "Junto", coeficiente: 4 },
      { numero: 3, nome: "Andamento com em pé, sentado ou deitado", coeficiente: 3 },
      { numero: 4, nome: "Chamada", coeficiente: 4 },
      { numero: 5, nome: "Enviar ao quadrado e deitar", coeficiente: 4 },
      { numero: 6, nome: "Controlo à distância", coeficiente: 4 },
      { numero: 7, nome: "Recuperar e saltar um obstáculo", coeficiente: 4 },
      { numero: 8, nome: "Envio aos cones/barril e regresso", coeficiente: 4 },
      { numero: 9, nome: "Impressão geral", coeficiente: 2 },
    ],
  },
  {
    id: "2",
    nome: "Classe 2",
    exercicios: [
      { numero: 1, nome: "Deitado em grupo durante 2 minutos, com os condutores fora de vista", coeficiente: 3 },
      { numero: 2, nome: "Junto", coeficiente: 4 },
      { numero: 3, nome: "Andamento com em pé, sentado ou deitado", coeficiente: 3 },
      { numero: 4, nome: "Chamada com paragem em pé", coeficiente: 3 },
      { numero: 5, nome: "Enviar ao quadrado, deitar e chamada", coeficiente: 4 },
      { numero: 6, nome: "Cobro com direções", coeficiente: 3 },
      { numero: 7, nome: "Discriminação olfativa e cobro", coeficiente: 3 },
      { numero: 8, nome: "Controlo à distância", coeficiente: 4 },
      { numero: 9, nome: "Envio ao redor de um grupo de cones/barril e regresso", coeficiente: 3 },
      { numero: 10, nome: "Impressão geral", coeficiente: 2 },
    ],
  },
  {
    id: "3",
    nome: "Classe 3",
    exercicios: [
      { numero: 1, nome: "Sentado em grupo durante 2 minutos, com os condutores fora de vista", coeficiente: 2 },
      { numero: 2, nome: "Deitado em grupo por 1 minuto com chamada", coeficiente: 2 },
      { numero: 3, nome: "Junto", coeficiente: 4 },
      { numero: 4, nome: "Ficar em pé, sentar-se e deitar-se em andamento", coeficiente: 3 },
      { numero: 5, nome: "Chamada com paragem em pé / deitado / sentado", coeficiente: 3 },
      { numero: 6, nome: "Enviar em frente com direções, com deitar e chamada", coeficiente: 4 },
      { numero: 7, nome: "Cobro com direções", coeficiente: 3 },
      { numero: 8, nome: "Envio à volta de um grupo de cones, parar, recuperar e saltar", coeficiente: 4 },
      { numero: 9, nome: "Cobro com discriminação olfativa", coeficiente: 3 },
      { numero: 10, nome: "Controlo à distância", coeficiente: 4 },
    ],
  },
];

// Notas possíveis por exercício (escala oficial).
export const NOTAS = [0, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10] as const;

export function getClasse(id: string): Classe | undefined {
  return CLASSES.find((c) => c.id === id);
}

/** Pontuação máxima de uma classe (soma dos coeficientes × 10). */
export function pontuacaoMaxima(classe: Classe): number {
  return classe.exercicios.reduce((s, e) => s + e.coeficiente, 0) * 10;
}

/** Percentagem (0..100, arredondada) de um total face ao máximo. */
export function percentagem(total: number, maximo: number): number {
  return maximo > 0 ? Math.round((total / maximo) * 100) : 0;
}

export interface Qualificacao {
  rotulo: string;
  variante: "excelente" | "muitobom" | "bom" | "sem";
}

/** Qualificação final com base na percentagem do total (80/70/60%). */
export function qualificacaoFinal(total: number, maximo: number): Qualificacao {
  const pct = maximo > 0 ? (total / maximo) * 100 : 0;
  if (pct >= 80) return { rotulo: "Excelente", variante: "excelente" };
  if (pct >= 70) return { rotulo: "Muito bom", variante: "muitobom" };
  if (pct >= 60) return { rotulo: "Bom", variante: "bom" };
  return { rotulo: "Sem qualificação", variante: "sem" };
}

/** Formata uma nota com ½ (5.5 -> "5½"). */
export function formatarNota(n: number): string {
  return Number.isInteger(n) ? String(n) : `${Math.floor(n)}½`;
}

/** Média das notas preenchidas (ignora as vazias). null se nenhuma preenchida. */
export function media(valores: (number | null)[]): number | null {
  const validos = valores.filter((v): v is number => v != null);
  if (validos.length === 0) return null;
  return validos.reduce((s, v) => s + v, 0) / validos.length;
}

/** Número máximo de juízes suportado. */
export const MAX_JUIZES = 4;

/** Pontos de um exercício = média dos juízes × coeficiente. null se sem notas. */
export function pontosExercicio(
  coeficiente: number,
  notas: (number | null)[]
): number | null {
  const m = media(notas);
  return m != null ? m * coeficiente : null;
}

export interface Resultado {
  total: number;
  maximo: number;
  percentagem: number;
  preenchidos: number;
  completo: boolean;
  qualificacao: Qualificacao;
}

/**
 * Resultado de um participante numa classe, a partir das notas
 * (nº do exercício -> uma nota por juiz). Encapsula a regra de cálculo:
 * total = Σ (média dos juízes × coeficiente).
 */
export function resultadoParticipante(
  classe: Classe,
  notas: Record<number, (number | null)[]>
): Resultado {
  const maximo = pontuacaoMaxima(classe);
  let total = 0;
  let preenchidos = 0;
  for (const ex of classe.exercicios) {
    const pontos = pontosExercicio(ex.coeficiente, notas[ex.numero] ?? []);
    if (pontos != null) {
      total += pontos;
      preenchidos++;
    }
  }
  return {
    total,
    maximo,
    percentagem: percentagem(total, maximo),
    preenchidos,
    completo: preenchidos === classe.exercicios.length,
    qualificacao: qualificacaoFinal(total, maximo),
  };
}
