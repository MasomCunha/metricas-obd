"use client";

import { useMemo, useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ExerciciosGrid } from "@/components/prova/exercicios-grid";
import {
  CLASSES,
  MAX_JUIZES,
  getClasse,
  resultadoParticipante,
} from "@/lib/obedience";
import type { MapaNotas } from "@/lib/agregacao";

export function CalculadoraView() {
  const [classeId, setClasseId] = useState<string>(CLASSES[0].id);
  const [numJuizes, setNumJuizes] = useState(1);
  // nº do exercício -> uma nota por juiz (índice = juiz)
  const [notas, setNotas] = useState<MapaNotas>({});

  const classe = getClasse(classeId)!;

  // Juízes sintéticos (sem nome) para a grelha.
  const juizes = useMemo(
    () =>
      Array.from({ length: numJuizes }, (_, i) => ({
        id: `j${i}`,
        nome: "",
      })),
    [numJuizes]
  );

  const resultado = useMemo(
    () => resultadoParticipante(classe, notas),
    [classe, notas]
  );

  function setNota(exNumero: number, juizId: string, valor: number | null) {
    const i = juizes.findIndex((j) => j.id === juizId);
    if (i < 0) return;
    setNotas((prev) => {
      const arr = [...(prev[exNumero] ?? [])];
      // garante comprimento suficiente
      while (arr.length < numJuizes) arr.push(null);
      arr[i] = valor;
      return { ...prev, [exNumero]: arr };
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Calculadora de coeficientes</CardTitle>
          <CardDescription>
            Calcula a pontuação de qualquer classe sem associar a provas nem
            binómios. Pontos = média dos juízes × coeficiente. Nada é guardado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="classe">Classe</Label>
              <Select
                id="classe"
                value={classeId}
                onValueChange={(v) => {
                  setClasseId(v);
                  setNotas({}); // recomeça notas ao mudar de classe
                }}
              >
                {CLASSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="juizes">Nº de juízes</Label>
              <Select
                id="juizes"
                value={numJuizes}
                onValueChange={(v) => setNumJuizes(Number(v))}
              >
                {Array.from({ length: MAX_JUIZES }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "juiz" : "juízes"}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Exercícios — {classe.nome}</CardTitle>
          <CardDescription>
            {resultado.preenchidos} de {classe.exercicios.length} exercícios com
            nota.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ExerciciosGrid
            classe={classe}
            juizes={juizes}
            notas={notas}
            onNota={setNota}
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
              Nota: ainda faltam exercícios por preencher — o total é provisório.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
