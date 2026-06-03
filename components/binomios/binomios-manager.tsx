"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";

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
import { CLASSES, getClasse } from "@/lib/obedience";
import type { ClasseId } from "@/lib/prova-types";
import {
  atualizarBinomio,
  apagarBinomio,
  criarBinomio,
} from "@/app/binomios/actions";

interface BinomioRow {
  id: string;
  cao: string;
  dono: string;
  classe: string;
  clubeId: string | null;
}

interface ClubeOption {
  id: string;
  nome: string;
}

export function BinomiosManager({
  binomios,
  clubes,
}: {
  binomios: BinomioRow[];
  clubes: ClubeOption[];
}) {
  const [cao, setCao] = useState("");
  const [dono, setDono] = useState("");
  const [classe, setClasse] = useState<ClasseId | "">("");
  const [clube, setClube] = useState("");
  const [pending, startTransition] = useTransition();

  function adicionar() {
    if (!cao.trim() || !classe) return;
    startTransition(async () => {
      await criarBinomio({ cao, dono, classe, clubeId: clube || null });
      setCao("");
      setDono("");
      setClasse("");
      setClube("");
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registo de binómios</CardTitle>
        <CardDescription>
          {binomios.length}{" "}
          {binomios.length === 1 ? "binómio" : "binómios"} registados.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto_auto] sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="cao">Cão</Label>
            <Input
              id="cao"
              value={cao}
              onChange={(e) => setCao(e.target.value)}
              placeholder="Ex.: Joy"
              onKeyDown={(e) => e.key === "Enter" && adicionar()}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dono">Dono / condutor</Label>
            <Input
              id="dono"
              value={dono}
              onChange={(e) => setDono(e.target.value)}
              placeholder="Ex.: Manuel Cunha"
              onKeyDown={(e) => e.key === "Enter" && adicionar()}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="classe">Classe</Label>
            <Select
              id="classe"
              value={classe}
              onValueChange={(v) => setClasse(v as ClasseId | "")}
              className="sm:w-40"
            >
              <option value="">— Classe —</option>
              {CLASSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="clube">Clube</Label>
            <Select
              id="clube"
              value={clube}
              onValueChange={(v) => setClube(v)}
              className="sm:w-44"
            >
              <option value="">— Sem clube —</option>
              {clubes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </Select>
          </div>
          <Button onClick={adicionar} disabled={!cao.trim() || !classe || pending}>
            <Plus /> Adicionar
          </Button>
        </div>

        {binomios.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Ainda não há binómios. Adiciona o primeiro acima.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cão</TableHead>
                <TableHead>Dono / condutor</TableHead>
                <TableHead>Classe</TableHead>
                <TableHead>Clube</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {binomios.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>
                    <Input
                      defaultValue={b.cao}
                      onBlur={(e) =>
                        e.target.value !== b.cao &&
                        atualizarBinomio(b.id, { cao: e.target.value })
                      }
                      className="h-8"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      defaultValue={b.dono}
                      onBlur={(e) =>
                        e.target.value !== b.dono &&
                        atualizarBinomio(b.id, { dono: e.target.value })
                      }
                      className="h-8"
                    />
                  </TableCell>
                  <TableCell>
                    <Select
                      value={b.classe}
                      onValueChange={(v) =>
                        atualizarBinomio(b.id, { classe: v as ClasseId })
                      }
                      className="h-8 w-32"
                    >
                      {CLASSES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {getClasse(c.id)?.nome}
                        </option>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={b.clubeId ?? ""}
                      onValueChange={(v) =>
                        atualizarBinomio(b.id, { clubeId: v || null })
                      }
                      className="h-8 w-40"
                    >
                      <option value="">— Sem clube —</option>
                      {clubes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome}
                        </option>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => apagarBinomio(b.id)}
                      aria-label={`Remover ${b.cao}`}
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
  );
}
