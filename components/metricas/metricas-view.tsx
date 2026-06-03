"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { getClasse } from "@/lib/obedience";
import {
  desempenhoPorCondicoes,
  resumoCondicoes,
  MIN_AMOSTRAS_CONDICAO,
  type DesempenhoCondicao,
  type ResumoDimensao,
} from "@/lib/agregacao";

export interface MediaExercicioMetrica {
  numero: number;
  nome: string;
  coeficiente: number;
  /** Nota média 0..10 (média das médias-dos-juízes entre provas). */
  notaMedia: number | null;
  /** Pontos médios (notaMedia × coeficiente). */
  media: number | null;
}

export interface ProvaNotas {
  provaNome: string;
  notas: { numero: number; nota: number | null }[];
}

export interface BinomioMetricasView {
  id: string;
  cao: string;
  dono: string;
  classe: string;
  classeNome: string;
  mediaExercicios: MediaExercicioMetrica[];
  provas: ProvaNotas[];
}

export interface CondicaoRow {
  binomioId: string;
  total: number;
  maximo: number;
  percentagem: number;
  temperatura: string | null;
  horario: string | null;
  hora: number | null;
  chuva: boolean | null;
}

const CORES = [
  "#2563eb",
  "#f97316",
  "#16a34a",
  "#a855f7",
  "#dc2626",
  "#0891b2",
];
const COR_BASE = "#94a3b8";
const COR_DESTAQUE = "#2563eb";

function truncar(s: string, max = 28): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

function arred(n: number, casas = 2): number {
  const f = 10 ** casas;
  return Math.round(n * f) / f;
}

function rotuloBinomio(b: { cao: string; dono: string }): string {
  return b.cao + (b.dono ? ` — ${b.dono}` : "");
}

export function MetricasView({
  binomios,
  condicoes,
}: {
  binomios: BinomioMetricasView[];
  condicoes: CondicaoRow[];
}) {
  // Classes presentes nos dados (para os filtros de classe).
  const classes = useMemo(() => {
    const vistas = new Map<string, string>();
    for (const b of binomios) if (!vistas.has(b.classe)) vistas.set(b.classe, b.classeNome);
    return Array.from(vistas, ([id, nome]) => ({ id, nome }));
  }, [binomios]);

  if (binomios.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Ainda não há dados. Regista pontuações em pelo menos uma prova.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Grafico1 binomios={binomios} />
      <Grafico2 binomios={binomios} classes={classes} />
      <Grafico3 binomios={binomios} />
      <Grafico4 binomios={binomios} condicoes={condicoes} />
    </div>
  );
}

// ── Sub-componente partilhado pelos gráficos 1 e 2 ──────────────────────────
// Barras de um exercício entre os binómios de uma classe (escala em pontos,
// 0..máximo do exercício). Destaca opcionalmente um binómio.
function ExercicioEntreBinomios({
  binomios,
  classeId,
  exercicioNum,
  destacarId,
}: {
  binomios: BinomioMetricasView[];
  classeId: string;
  exercicioNum: number;
  destacarId?: string;
}) {
  const ex = getClasse(classeId)?.exercicios.find((e) => e.numero === exercicioNum);
  const maxPts = ex ? ex.coeficiente * 10 : 100;

  const dados = useMemo(
    () =>
      binomios
        .filter((b) => b.classe === classeId)
        .map((b) => {
          const me = b.mediaExercicios.find((m) => m.numero === exercicioNum);
          return {
            id: b.id,
            binomio: rotuloBinomio(b),
            pontos: me?.media != null ? arred(me.media) : null,
            destaque: b.id === destacarId,
          };
        })
        .filter((d) => d.pontos != null)
        .sort((a, b) => (b.pontos as number) - (a.pontos as number)),
    [binomios, classeId, exercicioNum, destacarId]
  );

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">
        {ex ? `${ex.numero}. ${ex.nome}` : "Exercício"}{" "}
        <span className="text-muted-foreground">— máximo {maxPts} pontos</span>
      </p>
      {dados.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Sem dados para este exercício.
        </p>
      ) : (
        <div className="h-[22rem] w-full sm:h-[30rem]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dados} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, maxPts]} fontSize={12} />
              <YAxis
                type="category"
                dataKey="binomio"
                width={200}
                fontSize={11}
                tickFormatter={(v) => truncar(String(v))}
              />
              <Tooltip
                formatter={(value) => [`${value} pts`, "Pontos médios"]}
              />
              <Bar dataKey="pontos" name="Pontos médios" radius={[0, 4, 4, 0]}>
                {dados.map((d) => (
                  <Cell
                    key={d.id}
                    fill={
                      destacarId
                        ? d.destaque
                          ? COR_DESTAQUE
                          : COR_BASE
                        : COR_DESTAQUE
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

// ── Gráfico 1: binómio + exercício → pontos por prova ───────────────────────
function Grafico1({ binomios }: { binomios: BinomioMetricasView[] }) {
  const [binId, setBinId] = useState(binomios[0]?.id ?? "");
  const [exNum, setExNum] = useState<number | null>(null);

  const binomio = binomios.find((b) => b.id === binId) ?? binomios[0];
  const exercicios = getClasse(binomio.classe)?.exercicios ?? [];
  const exAtual =
    exNum != null && exercicios.some((e) => e.numero === exNum)
      ? exNum
      : exercicios[0]?.numero ?? null;
  const ex = exercicios.find((e) => e.numero === exAtual);
  const maxPts = ex ? ex.coeficiente * 10 : 100;

  const dados = useMemo(() => {
    if (exAtual == null || !ex) return [];
    return binomio.provas
      .map((p) => {
        const nota = p.notas.find((x) => x.numero === exAtual)?.nota;
        return {
          prova: p.provaNome,
          pontos: nota != null ? arred(nota * ex.coeficiente) : null,
        };
      })
      .filter((d) => d.pontos != null);
  }, [binomio, exAtual, ex]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Por exercício — entre provas</CardTitle>
        <CardDescription>
          Pontos do binómio escolhido num exercício, em cada prova em que
          competiu.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="g1-bin">Binómio</Label>
            <Select id="g1-bin" value={binId} onValueChange={setBinId}>
              {binomios.map((b) => (
                <option key={b.id} value={b.id}>
                  {rotuloBinomio(b)} ({b.classeNome})
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="g1-ex">Exercício</Label>
            <Select
              id="g1-ex"
              value={exAtual != null ? String(exAtual) : ""}
              onValueChange={(v) => setExNum(Number(v))}
            >
              {exercicios.map((e) => (
                <option key={e.numero} value={String(e.numero)}>
                  {e.numero}. {truncar(e.nome, 40)}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <p className="text-sm font-medium">
          {ex ? `${ex.numero}. ${ex.nome}` : "Exercício"}{" "}
          <span className="text-muted-foreground">— máximo {maxPts} pontos</span>
        </p>
        {dados.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Este binómio ainda não pontuou este exercício em nenhuma prova.
          </p>
        ) : (
          <div className="h-[22rem] w-full sm:h-[30rem]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dados} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, maxPts]} fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="prova"
                  width={200}
                  fontSize={11}
                  tickFormatter={(v) => truncar(String(v))}
                />
                <Tooltip formatter={(value) => [`${value} pts`, "Pontos"]} />
                <Bar
                  dataKey="pontos"
                  name="Pontos"
                  fill={COR_DESTAQUE}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Gráfico 2: classe + exercício → todos os binómios da classe ─────────────
function Grafico2({
  binomios,
  classes,
}: {
  binomios: BinomioMetricasView[];
  classes: { id: string; nome: string }[];
}) {
  const [classeId, setClasseId] = useState(classes[0]?.id ?? "");
  const [exNum, setExNum] = useState<number | null>(null);

  const classeAtual = classes.some((c) => c.id === classeId)
    ? classeId
    : classes[0]?.id ?? "";
  const exercicios = getClasse(classeAtual)?.exercicios ?? [];
  const exAtual =
    exNum != null && exercicios.some((e) => e.numero === exNum)
      ? exNum
      : exercicios[0]?.numero ?? null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Por exercício — por classe</CardTitle>
        <CardDescription>
          Pontos médios de um exercício entre todos os binómios de uma classe.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="g2-classe">Classe</Label>
            <Select id="g2-classe" value={classeAtual} onValueChange={setClasseId}>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="g2-ex">Exercício</Label>
            <Select
              id="g2-ex"
              value={exAtual != null ? String(exAtual) : ""}
              onValueChange={(v) => setExNum(Number(v))}
            >
              {exercicios.map((e) => (
                <option key={e.numero} value={String(e.numero)}>
                  {e.numero}. {truncar(e.nome, 40)}
                </option>
              ))}
            </Select>
          </div>
        </div>
        {exAtual != null && (
          <ExercicioEntreBinomios
            binomios={binomios}
            classeId={classeAtual}
            exercicioNum={exAtual}
          />
        )}
      </CardContent>
    </Card>
  );
}

// ── Gráfico 3: binómio → exercícios entre as provas (nota 0–10) ─────────────
function Grafico3({ binomios }: { binomios: BinomioMetricasView[] }) {
  const [binId, setBinId] = useState(binomios[0]?.id ?? "");
  const binomio = binomios.find((b) => b.id === binId) ?? binomios[0];
  const exercicios = getClasse(binomio.classe)?.exercicios ?? [];

  const dados = useMemo(() => {
    return exercicios.map((ex) => {
      const linha: Record<string, string | number> = {
        exercicio: `${ex.numero}. ${ex.nome}`,
        _coef: ex.coeficiente,
      };
      for (const p of binomio.provas) {
        const n = p.notas.find((x) => x.numero === ex.numero)?.nota;
        if (n != null) linha[p.provaNome] = arred(n);
      }
      return linha;
    });
  }, [binomio, exercicios]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Exercícios entre provas</CardTitle>
        <CardDescription>
          Nota média (0–10) de cada exercício do binómio em cada prova. A nota
          0–10 é comparável entre exercícios; os pontos (nota × coeficiente)
          surgem no tooltip.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-w-md space-y-1.5">
          <Label htmlFor="g3-bin">Binómio</Label>
          <Select id="g3-bin" value={binId} onValueChange={setBinId}>
            {binomios.map((b) => (
              <option key={b.id} value={b.id}>
                {rotuloBinomio(b)} ({b.classeNome})
              </option>
            ))}
          </Select>
        </div>
        {binomio.provas.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Este binómio ainda não pontuou em nenhuma prova.
          </p>
        ) : (
          <div className="h-[26rem] w-full sm:h-[36rem]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dados} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 10]} fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="exercicio"
                  width={200}
                  fontSize={11}
                  tickFormatter={(v) => truncar(String(v))}
                />
                <Tooltip
                  formatter={(value, name, item) => {
                    const v = Number(value);
                    const coef =
                      (item?.payload as { _coef?: number })?._coef ?? 0;
                    return [`${v} (${arred(v * coef)} pts)`, String(name)];
                  }}
                />
                <Legend />
                {binomio.provas.map((p, i) => (
                  <Bar
                    key={p.provaNome}
                    dataKey={p.provaNome}
                    fill={CORES[i % CORES.length]}
                    radius={[0, 4, 4, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Gráfico 4: desempenho por condições (global ou por binómio) ─────────────
const DIMENSOES = [
  { id: "temperatura", rotulo: "Temperatura" },
  { id: "horario", rotulo: "Horário" },
  { id: "hora", rotulo: "Hora do dia" },
  { id: "chuva", rotulo: "Chuva" },
] as const;

type DimId = (typeof DIMENSOES)[number]["id"];

function Grafico4({
  binomios,
  condicoes,
}: {
  binomios: BinomioMetricasView[];
  condicoes: CondicaoRow[];
}) {
  const [binId, setBinId] = useState("todos");
  const [dim, setDim] = useState<DimId>("temperatura");

  const filtradas = useMemo(
    () =>
      binId === "todos"
        ? condicoes
        : condicoes.filter((c) => c.binomioId === binId),
    [condicoes, binId]
  );

  const desempenho = useMemo(
    () => desempenhoPorCondicoes(filtradas),
    [filtradas]
  );
  const resumo = useMemo(() => resumoCondicoes(desempenho), [desempenho]);

  const dadosPorDim: Record<DimId, DesempenhoCondicao[]> = {
    temperatura: desempenho.porTemperatura,
    horario: desempenho.porHorario,
    hora: desempenho.porHora,
    chuva: desempenho.porChuva,
  };
  const dados = dadosPorDim[dim];
  const resumoDim = resumo[dim];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Desempenho por condições</CardTitle>
        <CardDescription>
          % média do total consoante as condições de prova. Agrega todos os
          binómios por defeito (mais dados = mais sinal).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-w-md space-y-1.5">
          <Label htmlFor="g4-bin">Binómio</Label>
          <Select id="g4-bin" value={binId} onValueChange={setBinId}>
            <option value="todos">Todos os binómios</option>
            {binomios.map((b) => (
              <option key={b.id} value={b.id}>
                {rotuloBinomio(b)} ({b.classeNome})
              </option>
            ))}
          </Select>
        </div>

        <Tabs value={dim} onValueChange={(v) => setDim(v as DimId)}>
          <TabsList className="flex h-auto flex-wrap">
            {DIMENSOES.map((d) => (
              <TabsTrigger key={d.id} value={d.id}>
                {d.rotulo}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={dim} className="space-y-4 pt-2">
            {dados.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Sem dados de condições para esta dimensão.
              </p>
            ) : (
              <>
                <div className="h-[18rem] w-full sm:h-[22rem]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dados} margin={{ left: 8, right: 16, top: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="chave" fontSize={12} />
                      <YAxis type="number" domain={[0, 100]} fontSize={12} />
                      <Tooltip
                        formatter={(value) => [`${value}%`, "% média"]}
                        labelFormatter={(label, payload) => {
                          const n = (payload?.[0]?.payload as { n?: number })?.n;
                          return n != null
                            ? `${label} · ${n} prova${n === 1 ? "" : "s"}`
                            : String(label);
                        }}
                      />
                      <Bar
                        dataKey="percentagemMedia"
                        name="% média"
                        fill="#16a34a"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <ResumoCorrelacao resumo={resumoDim} />
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function ResumoCorrelacao({ resumo }: { resumo: ResumoDimensao }) {
  if (!resumo.melhor || !resumo.pior || resumo.melhor === resumo.pior) {
    return (
      <p className="text-sm text-muted-foreground">
        São precisos pelo menos dois grupos com dados para comparar.
      </p>
    );
  }
  return (
    <div className="space-y-1 rounded-md border bg-muted/30 p-3 text-sm">
      <p>
        Melhor desempenho com{" "}
        <strong>{resumo.melhor.chave}</strong> (
        {resumo.melhor.percentagemMedia}% · {resumo.melhor.n} prova
        {resumo.melhor.n === 1 ? "" : "s"}); pior com{" "}
        <strong>{resumo.pior.chave}</strong> ({resumo.pior.percentagemMedia}% ·{" "}
        {resumo.pior.n} prova{resumo.pior.n === 1 ? "" : "s"}).
      </p>
      <p className="text-muted-foreground">
        Diferença de {resumo.delta} pontos percentuais entre o melhor e o pior.
      </p>
      {resumo.amostrasPequenas && (
        <p className="text-amber-600 dark:text-amber-500">
          ⚠ Alguns grupos têm menos de {MIN_AMOSTRAS_CONDICAO} provas — interpreta
          com cuidado.
        </p>
      )}
    </div>
  );
}
