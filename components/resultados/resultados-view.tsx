"use client";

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
import { type Qualificacao } from "@/lib/obedience";
import { MELHORES_POR_CLASSE } from "@/lib/agregacao";
import { exportarFinais, exportarRanking } from "@/lib/export-xlsx";

export interface LinhaFinalView {
  id: string;
  cao: string;
  dono: string;
  classe: string;
  classeNome: string;
  clubeId: string | null;
  clubeNome: string | null;
  nProvas: number;
  totalMedio: number;
  maximo: number;
  percentagemMedia: number;
  qualificacao: Qualificacao;
}

export interface RankingClubeClasseView {
  classe: string;
  classeNome: string;
  contam: number;
  totalDisponivel: number;
  mediaTopN: number;
  maximo: number;
}

export interface RankingClubeView {
  clubeId: string;
  clubeNome: string | null;
  nBinomios: number;
  porClasse: RankingClubeClasseView[];
  pontuacao: number;
  percentagem: number;
  qualificacao: Qualificacao;
}

function arred(n: number, casas = 2): number {
  const f = 10 ** casas;
  return Math.round(n * f) / f;
}

export function ResultadosView({
  finais,
  rankingClubes,
}: {
  finais: LinhaFinalView[];
  rankingClubes: RankingClubeView[];
}) {
  if (finais.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Ainda não há resultados. Regista pontuações em pelo menos uma prova.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Classificação final */}
      <Card>
        <CardHeader className="flex-col items-start justify-between gap-3 space-y-0 sm:flex-row sm:items-center">
          <div>
            <CardTitle>Classificação final</CardTitle>
            <CardDescription>
              Média dos totais entre as provas em que cada binómio pontuou.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={() =>
              exportarFinais(
                finais.map((f) => ({
                  cao: f.cao,
                  dono: f.dono,
                  classe: f.classe,
                  nProvas: f.nProvas,
                  totalMedio: arred(f.totalMedio),
                  maximo: f.maximo,
                  percentagemMedia: f.percentagemMedia,
                  qualificacao: f.qualificacao.rotulo,
                }))
              )
            }
          >
            <FileSpreadsheet /> Exportar (.xlsx)
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cão</TableHead>
                <TableHead>Dono / condutor</TableHead>
                <TableHead>Classe</TableHead>
                <TableHead className="text-right">Provas</TableHead>
                <TableHead className="text-right">Total médio</TableHead>
                <TableHead className="text-right">% média</TableHead>
                <TableHead>Qualificação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {finais.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.cao}</TableCell>
                  <TableCell>{f.dono || "—"}</TableCell>
                  <TableCell>{f.classeNome}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {f.nProvas}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {f.totalMedio.toLocaleString("pt-PT", {
                      maximumFractionDigits: 2,
                    })}
                    <span className="text-muted-foreground"> / {f.maximo}</span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {f.percentagemMedia}%
                  </TableCell>
                  <TableCell>
                    <Badge variant={f.qualificacao.variante}>
                      {f.qualificacao.rotulo}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Classificação por equipas (clube) */}
      <Card>
        <CardHeader className="flex-col items-start justify-between gap-3 space-y-0 sm:flex-row sm:items-center">
          <div>
            <CardTitle>Classificação por equipas (clube)</CardTitle>
            <CardDescription>
              Média dos {MELHORES_POR_CLASSE} melhores binómios por classe.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            disabled={rankingClubes.length === 0}
            onClick={() =>
              exportarRanking(
                rankingClubes.map((c) => ({
                  clube: c.clubeNome ?? "—",
                  nBinomios: c.nBinomios,
                  pontuacao: arred(c.pontuacao),
                  percentagem: c.percentagem,
                  qualificacao: c.qualificacao.rotulo,
                }))
              )
            }
          >
            <FileSpreadsheet /> Exportar (.xlsx)
          </Button>
        </CardHeader>
        <CardContent>
          {rankingClubes.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Sem clubes com binómios pontuados. Associa binómios a um clube para
              ver a classificação por equipas.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Clube</TableHead>
                  <TableHead className="text-right">Nº binómios</TableHead>
                  <TableHead className="text-right">Pontuação</TableHead>
                  <TableHead className="text-right">% média</TableHead>
                  <TableHead>Qualificação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rankingClubes.map((c) => (
                  <TableRow key={c.clubeId}>
                    <TableCell className="font-medium">
                      {c.clubeNome ?? "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {c.nBinomios}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {c.pontuacao.toLocaleString("pt-PT", {
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {c.percentagem}%
                    </TableCell>
                    <TableCell>
                      <Badge variant={c.qualificacao.variante}>
                        {c.qualificacao.rotulo}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
