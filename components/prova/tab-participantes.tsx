"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, UserPlus } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MAX_JUIZES, getClasse } from "@/lib/obedience";
import type { ProvaDados } from "@/lib/prova-dados";
import {
  inscrever,
  removerInscricao,
  setJuizes,
  setNomeJuiz,
} from "@/app/provas/actions";

export function TabParticipantes({ dados }: { dados: ProvaDados }) {
  const [binomioSel, setBinomioSel] = useState("");
  const [pending, startTransition] = useTransition();

  function adicionar() {
    if (!binomioSel) return;
    startTransition(async () => {
      await inscrever(dados.id, binomioSel);
      setBinomioSel("");
    });
  }

  return (
    <div className="space-y-6">
      {/* Juízes */}
      <Card>
        <CardHeader>
          <CardTitle>Juízes</CardTitle>
          <CardDescription>
            Define quantos juízes pontuam (1 a {MAX_JUIZES}). A nota de cada
            exercício é a média dos juízes preenchidos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-xs space-y-1.5">
            <Label htmlFor="numJuizes">Número de juízes</Label>
            <Select
              id="numJuizes"
              value={dados.juizes.length}
              onValueChange={(v) => setJuizes(dados.id, Number(v))}
            >
              {Array.from({ length: MAX_JUIZES }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "juiz" : "juízes"}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {dados.juizes.map((j, i) => (
              <div key={j.id} className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Nome do juiz {i + 1} (opcional)
                </Label>
                <Input
                  defaultValue={j.nome}
                  onBlur={(e) =>
                    e.target.value !== j.nome &&
                    setNomeJuiz(j.id, e.target.value, dados.id)
                  }
                  placeholder={`Juiz ${i + 1}`}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Participantes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="size-5" /> Participantes
          </CardTitle>
          <CardDescription>
            Inscreve binómios do registo partilhado nesta prova.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="binomio">Binómio</Label>
              <Select
                id="binomio"
                value={binomioSel}
                onValueChange={setBinomioSel}
              >
                <option value="">
                  {dados.binomiosDisponiveis.length === 0
                    ? "— sem binómios disponíveis —"
                    : "— seleciona um binómio —"}
                </option>
                {dados.binomiosDisponiveis.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.cao}
                    {b.dono ? ` — ${b.dono}` : ""} ({getClasse(b.classe)?.nome})
                  </option>
                ))}
              </Select>
            </div>
            <Button onClick={adicionar} disabled={!binomioSel || pending}>
              <Plus /> Inscrever
            </Button>
          </div>

          {dados.participantes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ainda não há participantes inscritos. Cria binómios em{" "}
              <strong>Binómios</strong> e inscreve-os aqui.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cão</TableHead>
                  <TableHead>Dono / condutor</TableHead>
                  <TableHead>Classe</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dados.participantes.map((p) => (
                  <TableRow key={p.inscricaoId}>
                    <TableCell className="font-medium">
                      {p.binomio.cao}
                    </TableCell>
                    <TableCell>{p.binomio.dono || "—"}</TableCell>
                    <TableCell>{getClasse(p.binomio.classe)?.nome}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removerInscricao(p.inscricaoId, dados.id)}
                        aria-label={`Remover ${p.binomio.cao}`}
                      >
                        <Trash2 className="text-destructive" />
                      </Button>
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
