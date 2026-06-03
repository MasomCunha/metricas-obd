"use client";

import { useMemo } from "react";
import { FileSpreadsheet } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CLASSES, resultadoParticipante } from "@/lib/obedience";
import { notasParaMapa } from "@/lib/agregacao";
import { exportarProva } from "@/lib/export-xlsx";
import type { ProvaDados } from "@/lib/prova-dados";

export function TabResultados({ dados }: { dados: ProvaDados }) {
  const porClasse = useMemo(
    () =>
      CLASSES.map((classe) => {
        const participantes = dados.participantes
          .filter((p) => p.binomio.classe === classe.id)
          .map((p) => ({
            participante: p,
            resultado: resultadoParticipante(
              classe,
              notasParaMapa(p.notas, dados.juizes)
            ),
          }))
          .sort((a, b) => b.resultado.total - a.resultado.total);
        return { classe, participantes };
      }).filter((g) => g.participantes.length > 0),
    [dados.participantes, dados.juizes]
  );

  const semDados = dados.participantes.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Classificação desta prova por classe (ordenada por total).
        </p>
        <Button onClick={() => exportarProva(dados)} disabled={semDados}>
          <FileSpreadsheet /> Exportar para Excel (.xlsx)
        </Button>
      </div>

      {semDados ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Sem participantes para mostrar.
          </CardContent>
        </Card>
      ) : (
        porClasse.map(({ classe, participantes }) => (
          <Card key={classe.id}>
            <CardHeader>
              <CardTitle>{classe.nome}</CardTitle>
              <CardDescription>
                {participantes.length}{" "}
                {participantes.length === 1 ? "participante" : "participantes"} ·
                máximo {participantes[0].resultado.maximo} pts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">#</TableHead>
                    <TableHead>Cão</TableHead>
                    <TableHead>Dono / condutor</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">%</TableHead>
                    <TableHead>Qualificação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {participantes.map(({ participante, resultado }, i) => (
                    <TableRow key={participante.inscricaoId}>
                      <TableCell className="text-muted-foreground">
                        {i + 1}
                      </TableCell>
                      <TableCell className="font-medium">
                        {participante.binomio.cao}
                      </TableCell>
                      <TableCell>{participante.binomio.dono || "—"}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {resultado.total.toLocaleString("pt-PT")}
                        <span className="text-muted-foreground">
                          {" "}
                          / {resultado.maximo}
                        </span>
                        {!resultado.completo && (
                          <span
                            className="ml-1 text-amber-600"
                            title="Faltam exercícios por preencher"
                          >
                            *
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {resultado.percentagem}%
                      </TableCell>
                      <TableCell>
                        <Badge variant={resultado.qualificacao.variante}>
                          {resultado.qualificacao.rotulo}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))
      )}

      {!semDados && (
        <p className="text-xs text-muted-foreground">
          * total provisório — ainda há exercícios por preencher.
        </p>
      )}
    </div>
  );
}
