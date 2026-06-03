import { prisma } from "@/lib/prisma";
import {
  getClasse,
  media,
  resultadoParticipante,
} from "@/lib/obedience";
import { notasParaMapa } from "@/lib/agregacao";
import { MetricasView } from "@/components/metricas/metricas-view";
import type {
  BinomioMetricasView,
  CondicaoRow,
} from "@/components/metricas/metricas-view";

export const dynamic = "force-dynamic";

export default async function MetricasPage() {
  const binomios = await prisma.binomio.findMany({
    orderBy: [{ classe: "asc" }, { cao: "asc" }],
    include: {
      inscricoes: {
        include: { notas: true, prova: { include: { juizes: true } } },
      },
    },
  });

  const dados: BinomioMetricasView[] = [];
  const condicoes: CondicaoRow[] = [];

  for (const b of binomios) {
    const classe = getClasse(b.classe);
    if (!classe) continue;

    const mapas: Record<number, (number | null)[]>[] = [];
    const provas: BinomioMetricasView["provas"] = [];

    for (const insc of b.inscricoes) {
      const mapa = notasParaMapa(insc.notas, insc.prova.juizes);
      const r = resultadoParticipante(classe, mapa);
      if (r.preenchidos === 0) continue;

      mapas.push(mapa);
      provas.push({
        provaNome: insc.prova.nome,
        notas: classe.exercicios.map((ex) => ({
          numero: ex.numero,
          nota: media(mapa[ex.numero] ?? []),
        })),
      });
      condicoes.push({
        binomioId: b.id,
        total: r.total,
        maximo: r.maximo,
        percentagem: r.percentagem,
        temperatura: insc.temperatura ?? null,
        horario: insc.horario ?? null,
        hora: insc.hora ?? null,
        chuva: insc.chuva ?? null,
      });
    }

    if (mapas.length === 0) continue;

    // Pontos/nota médios por exercício entre as provas deste binómio.
    const mediaExercicios = classe.exercicios.map((ex) => {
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
        media: notaMedia != null ? notaMedia * ex.coeficiente : null,
      };
    });

    dados.push({
      id: b.id,
      cao: b.cao,
      dono: b.dono,
      classe: b.classe,
      classeNome: classe.nome,
      mediaExercicios,
      provas,
    });
  }

  dados.sort((a, b) => a.classe.localeCompare(b.classe) || a.cao.localeCompare(b.cao));

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Métricas</h1>
        <p className="text-sm text-muted-foreground">
          Análise das pontuações por exercício, entre provas e por condições de
          prova (temperatura, horário, hora e chuva).
        </p>
      </header>

      <MetricasView binomios={dados} condicoes={condicoes} />
    </main>
  );
}
