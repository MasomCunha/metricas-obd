"use client";

import { useMemo, useState, useTransition } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ExerciciosGrid } from "@/components/prova/exercicios-grid";
import { getClasse, resultadoParticipante } from "@/lib/obedience";
import { notasParaMapa } from "@/lib/agregacao";
import type { ProvaDados } from "@/lib/prova-dados";
import { setCondicoes, setNota } from "@/app/provas/actions";

export function TabPontuacoes({ dados }: { dados: ProvaDados }) {
  const [inscricaoId, setInscricaoId] = useState("");
  const [, startTransition] = useTransition();

  const participante = dados.participantes.find(
    (p) => p.inscricaoId === inscricaoId
  );
  const classe = participante
    ? getClasse(participante.binomio.classe)
    : undefined;

  const mapa = useMemo(
    () =>
      participante ? notasParaMapa(participante.notas, dados.juizes) : {},
    [participante, dados.juizes]
  );

  const resultado = useMemo(
    () => (classe ? resultadoParticipante(classe, mapa) : null),
    [classe, mapa]
  );

  if (dados.participantes.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Inscreve participantes no separador <strong>Participantes</strong>{" "}
          antes de registar pontuações.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Registar pontuações</CardTitle>
          <CardDescription>
            Escolhe um participante e introduz as notas de cada juiz por
            exercício. Guarda automaticamente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-w-md space-y-1.5">
            <Label htmlFor="participante">Participante</Label>
            <Select
              id="participante"
              value={inscricaoId}
              onValueChange={setInscricaoId}
            >
              <option value="">— Seleciona o participante —</option>
              {dados.participantes.map((p) => (
                <option key={p.inscricaoId} value={p.inscricaoId}>
                  {p.binomio.cao}
                  {p.binomio.dono ? ` — ${p.binomio.dono}` : ""} (
                  {getClasse(p.binomio.classe)?.nome})
                </option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      {participante && (
        <Card>
          <CardHeader>
            <CardTitle>Condições</CardTitle>
            <CardDescription>
              Condições em que o binómio competiu (para métricas).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="cond-temperatura">Temperatura</Label>
                <Select
                  id="cond-temperatura"
                  value={participante.temperatura ?? ""}
                  onValueChange={(v) =>
                    startTransition(() =>
                      setCondicoes(
                        participante.inscricaoId,
                        { temperatura: v || null },
                        dados.id
                      )
                    )
                  }
                >
                  <option value="">—</option>
                  <option value="frio">Frio</option>
                  <option value="ameno">Ameno</option>
                  <option value="calor">Calor</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cond-chuva">Chuva</Label>
                <Select
                  id="cond-chuva"
                  value={
                    participante.chuva == null
                      ? ""
                      : participante.chuva
                        ? "sim"
                        : "nao"
                  }
                  onValueChange={(v) =>
                    startTransition(() =>
                      setCondicoes(
                        participante.inscricaoId,
                        { chuva: v === "" ? null : v === "sim" },
                        dados.id
                      )
                    )
                  }
                >
                  <option value="">—</option>
                  <option value="sim">Sim</option>
                  <option value="nao">Não</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cond-horario">Horário</Label>
                <Select
                  id="cond-horario"
                  value={participante.horario ?? ""}
                  onValueChange={(v) =>
                    startTransition(() =>
                      setCondicoes(
                        participante.inscricaoId,
                        { horario: v || null },
                        dados.id
                      )
                    )
                  }
                >
                  <option value="">—</option>
                  <option value="diurno">Diurno</option>
                  <option value="noturno">Noturno</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cond-hora">Hora (1–24)</Label>
                <Input
                  id="cond-hora"
                  type="number"
                  min={1}
                  max={24}
                  defaultValue={participante.hora ?? ""}
                  onBlur={(e) => {
                    const raw = e.target.value.trim();
                    let hora: number | null = null;
                    if (raw !== "") {
                      const n = parseInt(raw, 10);
                      if (!Number.isNaN(n)) {
                        hora = Math.max(1, Math.min(24, n));
                      }
                    }
                    startTransition(() =>
                      setCondicoes(
                        participante.inscricaoId,
                        { hora },
                        dados.id
                      )
                    );
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {participante && classe && resultado && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Exercícios — {classe.nome}</CardTitle>
              <CardDescription>
                Pontos = média dos juízes × coeficiente. {resultado.preenchidos}{" "}
                de {classe.exercicios.length} exercícios com nota.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ExerciciosGrid
                classe={classe}
                juizes={dados.juizes}
                notas={mapa}
                onNota={(ex, juizId, valor) =>
                  setNota(participante.inscricaoId, ex, juizId, valor, dados.id)
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resultado parcial</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-3xl font-bold tabular-nums">
                    {resultado.total.toLocaleString("pt-PT")}{" "}
                    <span className="text-lg font-normal text-muted-foreground">
                      / {resultado.maximo} pts
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Percentagem</p>
                  <p className="text-3xl font-bold tabular-nums">
                    {resultado.percentagem}%
                  </p>
                </div>
                <Badge variant={resultado.qualificacao.variante}>
                  {resultado.qualificacao.rotulo}
                </Badge>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.min(resultado.percentagem, 100)}%` }}
                />
              </div>

              {!resultado.completo && (
                <p className="text-xs text-muted-foreground">
                  Nota: ainda faltam exercícios por preencher — o total é
                  provisório.
                </p>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
