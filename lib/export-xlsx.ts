import * as XLSX from "xlsx";

import {
  CLASSES,
  getClasse,
  pontosExercicio,
  resultadoParticipante,
} from "@/lib/obedience";
import { notasParaMapa } from "@/lib/agregacao";
import type { ProvaDados } from "@/lib/prova-dados";

/**
 * Exporta os resultados de uma prova para .xlsx (uma folha por classe com
 * participantes) e dispara o download.
 */
export function exportarProva(dados: ProvaDados): void {
  const wb = XLSX.utils.book_new();
  let folhas = 0;

  for (const classe of CLASSES) {
    const participantes = dados.participantes.filter(
      (p) => p.binomio.classe === classe.id
    );
    if (participantes.length === 0) continue;

    const cabecalho = [
      "Dono / condutor",
      "Cão",
      ...classe.exercicios.map((ex) => `${ex.numero}. ${ex.nome}`),
      "Total",
      "Máximo",
      "%",
      "Qualificação",
    ];

    const linhas = participantes.map((p) => {
      const mapa = notasParaMapa(p.notas, dados.juizes);
      const r = resultadoParticipante(classe, mapa);
      const pontosPorEx = classe.exercicios.map((ex) => {
        const pontos = pontosExercicio(ex.coeficiente, mapa[ex.numero] ?? []);
        return pontos ?? "";
      });
      return [
        p.binomio.dono,
        p.binomio.cao,
        ...pontosPorEx,
        r.total,
        r.maximo,
        r.percentagem,
        r.qualificacao.rotulo,
      ];
    });

    const ws = XLSX.utils.aoa_to_sheet([cabecalho, ...linhas]);
    XLSX.utils.book_append_sheet(
      wb,
      ws,
      getClasse(classe.id)?.nome ?? `Classe ${classe.id}`
    );
    folhas++;
  }

  if (folhas === 0) return;
  const nomeFicheiro = `resultados-${dados.nome
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.xlsx`;
  XLSX.writeFile(wb, nomeFicheiro || "resultados.xlsx");
}

/** Linha já calculada para a folha de resultados finais agregados. */
export interface LinhaFinal {
  cao: string;
  dono: string;
  classe: string;
  nProvas: number;
  totalMedio: number;
  maximo: number;
  percentagemMedia: number;
  qualificacao: string;
}

/** Exporta a classificação final agregada para .xlsx. */
export function exportarFinais(linhas: LinhaFinal[]): void {
  if (linhas.length === 0) return;
  const cabecalho = [
    "Cão",
    "Dono / condutor",
    "Classe",
    "Nº de provas",
    "Total médio",
    "Máximo",
    "% média",
    "Qualificação",
  ];
  const dados = linhas.map((l) => [
    l.cao,
    l.dono,
    getClasse(l.classe)?.nome ?? l.classe,
    l.nProvas,
    l.totalMedio,
    l.maximo,
    l.percentagemMedia,
    l.qualificacao,
  ]);
  const ws = XLSX.utils.aoa_to_sheet([cabecalho, ...dados]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Resultados finais");
  XLSX.writeFile(wb, "resultados-finais.xlsx");
}

/** Linha já calculada para a folha do ranking por equipas (clube). */
export interface LinhaRanking {
  clube: string;
  nBinomios: number;
  pontuacao: number;
  percentagem: number;
  qualificacao: string;
}

/** Exporta a classificação por equipas (clube) para .xlsx. */
export function exportarRanking(linhas: LinhaRanking[]): void {
  if (linhas.length === 0) return;
  const cabecalho = [
    "Clube",
    "Nº de binómios",
    "Pontuação",
    "% média",
    "Qualificação",
  ];
  const dados = linhas.map((l) => [
    l.clube,
    l.nBinomios,
    l.pontuacao,
    l.percentagem,
    l.qualificacao,
  ]);
  const ws = XLSX.utils.aoa_to_sheet([cabecalho, ...dados]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Ranking por equipa");
  XLSX.writeFile(wb, "ranking-equipas.xlsx");
}
