// Lógica pura de agregação entre provas. Reutiliza os helpers de domínio de
// `obedience.ts`. Recebe formas simples (não acopla a tipos do Prisma).

import {
  media,
  percentagem,
  pontosExercicio,
  qualificacaoFinal,
  type Classe,
  type Qualificacao,
  type Resultado,
} from "@/lib/obedience";

export type MapaNotas = Record<number, (number | null)[]>;

export interface NotaLin {
  exercicio: number;
  juizId: string;
  valor: number;
}
export interface JuizLin {
  id: string;
  ordem: number;
}

/**
 * Converte as notas relacionais (uma linha por exercício/juiz) no mapa usado
 * pelos helpers de domínio: nº do exercício -> uma nota por juiz (índice = ordem).
 */
export function notasParaMapa(notas: NotaLin[], juizes: JuizLin[]): MapaNotas {
  const n = juizes.length;
  const ordemPorId = new Map(juizes.map((j) => [j.id, j.ordem]));
  const mapa: MapaNotas = {};
  for (const nota of notas) {
    const idx = ordemPorId.get(nota.juizId);
    if (idx == null || idx < 0 || idx >= n) continue;
    if (!mapa[nota.exercicio]) {
      mapa[nota.exercicio] = Array.from({ length: n }, () => null);
    }
    mapa[nota.exercicio][idx] = nota.valor;
  }
  return mapa;
}

export interface MediaFinal {
  nProvas: number;
  totalMedio: number;
  maximo: number;
  percentagemMedia: number;
  qualificacao: Qualificacao;
}

/**
 * Pontuação final de um binómio = média dos totais das provas em que pontuou.
 * `resultados` deve conter apenas provas com pelo menos um exercício preenchido.
 */
export function mediaFinal(classe: Classe, resultados: Resultado[]): MediaFinal {
  const maximo = resultados[0]?.maximo ?? 0;
  const nProvas = resultados.length;
  const totalMedio =
    nProvas > 0 ? resultados.reduce((s, r) => s + r.total, 0) / nProvas : 0;
  const percentagemMedia = percentagem(totalMedio, maximo);
  return {
    nProvas,
    totalMedio,
    maximo,
    percentagemMedia,
    qualificacao: qualificacaoFinal(totalMedio, maximo),
  };
}

export interface MediaExercicio {
  numero: number;
  nome: string;
  media: number | null;
}

/**
 * Para cada exercício da classe, média dos pontos (média dos juízes × coef.)
 * entre os vários mapas de notas dados, ignorando os que não têm nota.
 * Serve tanto para "média de um binómio entre provas" como para
 * "média de uma prova entre os seus inscritos".
 */
export function mediaPorExercicio(
  classe: Classe,
  mapas: MapaNotas[]
): MediaExercicio[] {
  return classe.exercicios.map((ex) => {
    const pontos = mapas
      .map((m) => pontosExercicio(ex.coeficiente, m[ex.numero] ?? []))
      .filter((p): p is number => p != null);
    const media =
      pontos.length > 0
        ? pontos.reduce((s, p) => s + p, 0) / pontos.length
        : null;
    return { numero: ex.numero, nome: ex.nome, media };
  });
}

export interface NotaMediaExercicio {
  numero: number;
  nome: string;
  coeficiente: number;
  /** Média 0..10 das médias-dos-juízes entre os mapas (comparável entre exercícios). */
  notaMedia: number | null;
  /** notaMedia × coeficiente (pontos). */
  pontosMedia: number | null;
}

/**
 * Para cada exercício, média (0..10) das médias-dos-juízes entre os vários mapas.
 * Ao contrário de `mediaPorExercicio` (em pontos), a `notaMedia` é comparável entre
 * exercícios porque não inclui o coeficiente; `pontosMedia` reaplica o coeficiente.
 */
export function notasMediaPorExercicio(
  classe: Classe,
  mapas: MapaNotas[]
): NotaMediaExercicio[] {
  return classe.exercicios.map((ex) => {
    const notas = mapas
      .map((m) => media(m[ex.numero] ?? []))
      .filter((v): v is number => v != null);
    const notaMedia =
      notas.length > 0
        ? notas.reduce((s, v) => s + v, 0) / notas.length
        : null;
    return {
      numero: ex.numero,
      nome: ex.nome,
      coeficiente: ex.coeficiente,
      notaMedia,
      pontosMedia: notaMedia != null ? notaMedia * ex.coeficiente : null,
    };
  });
}

// ── Ranking por equipas (clube) ────────────────────────────────────────────

/** Nº de melhores binómios por classe que contam para o ranking do clube. */
export const MELHORES_POR_CLASSE = 3;

export interface BinomioFinal {
  id: string;
  clubeId: string | null;
  clubeNome: string | null;
  classe: string;
  totalMedio: number;
  maximo: number;
}

export interface RankingClubeClasse {
  classe: string;
  /** Nº de binómios que efetivamente contam (até topN). */
  contam: number;
  /** Nº total de binómios desse clube nessa classe. */
  totalDisponivel: number;
  /** Média dos totais dos melhores `topN` binómios dessa classe. */
  mediaTopN: number;
  maximo: number;
}

export interface RankingClube {
  clubeId: string;
  clubeNome: string | null;
  nBinomios: number;
  porClasse: RankingClubeClasse[];
  /** Média das `mediaTopN` por classe. */
  pontuacao: number;
  /** percentagem(pontuacao, média dos máximos por classe). */
  percentagem: number;
}

/**
 * Classificação por equipas: por clube, para cada classe escolhe os melhores
 * `topN` binómios (por totalMedio) e faz a média; a pontuação do clube é a média
 * dessas médias entre as classes em que tem binómios. Ignora binómios sem clube.
 */
export function rankingClubes(
  finais: BinomioFinal[],
  topN: number = MELHORES_POR_CLASSE
): RankingClube[] {
  const porClube = new Map<string, BinomioFinal[]>();
  for (const f of finais) {
    if (f.clubeId == null) continue;
    const lista = porClube.get(f.clubeId);
    if (lista) lista.push(f);
    else porClube.set(f.clubeId, [f]);
  }

  const clubes: RankingClube[] = [];
  for (const [clubeId, binomios] of porClube) {
    const clubeNome = binomios[0]?.clubeNome ?? null;

    const classes = Array.from(new Set(binomios.map((b) => b.classe))).sort(
      (a, b) => a.localeCompare(b)
    );
    const porClasse: RankingClubeClasse[] = [];
    for (const classe of classes) {
      const daClasse = binomios
        .filter((b) => b.classe === classe)
        .sort((a, b) => b.totalMedio - a.totalMedio);
      const melhores = daClasse.slice(0, topN);
      const mediaTopN =
        melhores.length > 0
          ? melhores.reduce((s, b) => s + b.totalMedio, 0) / melhores.length
          : 0;
      porClasse.push({
        classe,
        contam: melhores.length,
        totalDisponivel: daClasse.length,
        mediaTopN,
        maximo: daClasse[0]?.maximo ?? 0,
      });
    }

    const pontuacao =
      porClasse.length > 0
        ? porClasse.reduce((s, c) => s + c.mediaTopN, 0) / porClasse.length
        : 0;
    const maximoMedio =
      porClasse.length > 0
        ? porClasse.reduce((s, c) => s + c.maximo, 0) / porClasse.length
        : 0;

    clubes.push({
      clubeId,
      clubeNome,
      nBinomios: binomios.length,
      porClasse,
      pontuacao,
      percentagem: percentagem(pontuacao, maximoMedio),
    });
  }

  clubes.sort((a, b) => b.pontuacao - a.pontuacao);
  return clubes;
}

// ── Desempenho por condições ───────────────────────────────────────────────

export interface ResultadoCondicoes {
  total: number;
  maximo: number;
  percentagem: number;
  temperatura: string | null;
  horario: string | null;
  hora: number | null;
  chuva: boolean | null;
}

export interface DesempenhoCondicao {
  chave: string;
  n: number;
  totalMedio: number;
  percentagemMedia: number;
}

export interface DesempenhoPorCondicoes {
  porTemperatura: DesempenhoCondicao[];
  porHorario: DesempenhoCondicao[];
  porHora: DesempenhoCondicao[];
  porChuva: DesempenhoCondicao[];
}

const ORDEM_TEMPERATURA = ["frio", "ameno", "calor"];
const ORDEM_HORARIO = ["diurno", "noturno"];
const ORDEM_CHUVA = ["Sem chuva", "Com chuva"];

function agrupar(
  resultados: ResultadoCondicoes[],
  chaveDe: (r: ResultadoCondicoes) => string | null,
  ordenar: (a: string, b: string) => number
): DesempenhoCondicao[] {
  const grupos = new Map<string, ResultadoCondicoes[]>();
  for (const r of resultados) {
    const chave = chaveDe(r);
    if (chave == null) continue;
    const lista = grupos.get(chave);
    if (lista) lista.push(r);
    else grupos.set(chave, [r]);
  }

  const saida: DesempenhoCondicao[] = [];
  for (const [chave, lista] of grupos) {
    const n = lista.length;
    const totalMedio = lista.reduce((s, r) => s + r.total, 0) / n;
    const maximoMedio = lista.reduce((s, r) => s + r.maximo, 0) / n;
    saida.push({
      chave,
      n,
      totalMedio,
      percentagemMedia: percentagem(totalMedio, maximoMedio),
    });
  }
  saida.sort((a, b) => ordenar(a.chave, b.chave));
  return saida;
}

function ordemPorLista(ordem: string[]) {
  return (a: string, b: string) => {
    const ia = ordem.indexOf(a);
    const ib = ordem.indexOf(b);
    return (ia < 0 ? ordem.length : ia) - (ib < 0 ? ordem.length : ib);
  };
}

/** Médias de desempenho agregadas por temperatura, horário e hora do dia. */
export function desempenhoPorCondicoes(
  resultados: ResultadoCondicoes[]
): DesempenhoPorCondicoes {
  return {
    porTemperatura: agrupar(
      resultados,
      (r) => r.temperatura,
      ordemPorLista(ORDEM_TEMPERATURA)
    ),
    porHorario: agrupar(
      resultados,
      (r) => r.horario,
      ordemPorLista(ORDEM_HORARIO)
    ),
    porHora: agrupar(
      resultados,
      (r) => (r.hora != null ? `${r.hora}h` : null),
      (a, b) => parseInt(a, 10) - parseInt(b, 10)
    ),
    porChuva: agrupar(
      resultados,
      (r) => (r.chuva == null ? null : r.chuva ? "Com chuva" : "Sem chuva"),
      ordemPorLista(ORDEM_CHUVA)
    ),
  };
}

// ── Resumo / correlação simples das condições ──────────────────────────────

/** Nº mínimo de provas num grupo para o considerarmos fiável. */
export const MIN_AMOSTRAS_CONDICAO = 3;

export interface ResumoDimensao {
  /** Grupo com maior % média. */
  melhor: DesempenhoCondicao | null;
  /** Grupo com menor % média. */
  pior: DesempenhoCondicao | null;
  /** melhor.percentagemMedia − pior.percentagemMedia (0 se < 2 grupos). */
  delta: number;
  /** Algum grupo tem menos de MIN_AMOSTRAS_CONDICAO provas. */
  amostrasPequenas: boolean;
}

export interface ResumoCondicoes {
  temperatura: ResumoDimensao;
  horario: ResumoDimensao;
  hora: ResumoDimensao;
  chuva: ResumoDimensao;
}

function resumirDimensao(grupos: DesempenhoCondicao[]): ResumoDimensao {
  if (grupos.length === 0) {
    return { melhor: null, pior: null, delta: 0, amostrasPequenas: false };
  }
  let melhor = grupos[0];
  let pior = grupos[0];
  for (const g of grupos) {
    if (g.percentagemMedia > melhor.percentagemMedia) melhor = g;
    if (g.percentagemMedia < pior.percentagemMedia) pior = g;
  }
  return {
    melhor,
    pior,
    delta:
      grupos.length > 1
        ? percentagemArred(melhor.percentagemMedia - pior.percentagemMedia)
        : 0,
    amostrasPequenas: grupos.some((g) => g.n < MIN_AMOSTRAS_CONDICAO),
  };
}

function percentagemArred(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Lê o desempenho agregado e devolve, por dimensão, o melhor/pior grupo, o
 * intervalo (delta de % média) e se há grupos com poucas amostras. Puro.
 */
export function resumoCondicoes(d: DesempenhoPorCondicoes): ResumoCondicoes {
  return {
    temperatura: resumirDimensao(d.porTemperatura),
    horario: resumirDimensao(d.porHorario),
    hora: resumirDimensao(d.porHora),
    chuva: resumirDimensao(d.porChuva),
  };
}
