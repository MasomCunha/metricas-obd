import { prisma } from "@/lib/prisma";
import {
  getClasse,
  qualificacaoFinal,
  resultadoParticipante,
  type Resultado,
} from "@/lib/obedience";
import {
  mediaFinal,
  notasParaMapa,
  rankingClubes,
  type BinomioFinal,
} from "@/lib/agregacao";
import { ResultadosView } from "@/components/resultados/resultados-view";
import type {
  LinhaFinalView,
  RankingClubeView,
} from "@/components/resultados/resultados-view";

export const dynamic = "force-dynamic";

export default async function ResultadosPage() {
  const binomios = await prisma.binomio.findMany({
    orderBy: [{ classe: "asc" }, { cao: "asc" }],
    include: {
      clube: true,
      inscricoes: {
        include: { notas: true, prova: { include: { juizes: true } } },
      },
    },
  });

  // ── Classificação final por binómio (média entre provas) ──────────────────
  const finais: LinhaFinalView[] = [];
  for (const b of binomios) {
    const classe = getClasse(b.classe);
    if (!classe) continue;

    const resultados: Resultado[] = [];
    for (const insc of b.inscricoes) {
      const mapa = notasParaMapa(insc.notas, insc.prova.juizes);
      const r = resultadoParticipante(classe, mapa);
      if (r.preenchidos > 0) resultados.push(r);
    }
    if (resultados.length === 0) continue;

    const mf = mediaFinal(classe, resultados);
    finais.push({
      id: b.id,
      cao: b.cao,
      dono: b.dono,
      classe: b.classe,
      classeNome: classe.nome,
      clubeId: b.clubeId ?? null,
      clubeNome: b.clube?.nome ?? null,
      nProvas: mf.nProvas,
      totalMedio: mf.totalMedio,
      maximo: mf.maximo,
      percentagemMedia: mf.percentagemMedia,
      qualificacao: mf.qualificacao,
    });
  }
  finais.sort(
    (a, b) =>
      a.classe.localeCompare(b.classe) || b.totalMedio - a.totalMedio
  );

  // ── Classificação por equipas (clube) ─────────────────────────────────────
  const binomiosFinais: BinomioFinal[] = finais.map((f) => ({
    id: f.id,
    clubeId: f.clubeId,
    clubeNome: f.clubeNome,
    classe: f.classe,
    totalMedio: f.totalMedio,
    maximo: f.maximo,
  }));
  const ranking: RankingClubeView[] = rankingClubes(binomiosFinais).map((c) => {
    const maximoMedio =
      c.porClasse.length > 0
        ? c.porClasse.reduce((s, p) => s + p.maximo, 0) / c.porClasse.length
        : 0;
    return {
      clubeId: c.clubeId,
      clubeNome: c.clubeNome,
      nBinomios: c.nBinomios,
      porClasse: c.porClasse.map((p) => ({
        classe: p.classe,
        classeNome: getClasse(p.classe)?.nome ?? p.classe,
        contam: p.contam,
        totalDisponivel: p.totalDisponivel,
        mediaTopN: p.mediaTopN,
        maximo: p.maximo,
      })),
      pontuacao: c.pontuacao,
      percentagem: c.percentagem,
      qualificacao: qualificacaoFinal(c.pontuacao, maximoMedio),
    };
  });

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Resultados finais</h1>
        <p className="text-sm text-muted-foreground">
          Pontuação final de cada binómio = média dos totais das provas em que
          pontuou. Vê os gráficos de análise em Métricas.
        </p>
      </header>

      <ResultadosView finais={finais} rankingClubes={ranking} />
    </main>
  );
}
