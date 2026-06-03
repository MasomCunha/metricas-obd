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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  criarClube,
  renomearClube,
  apagarClube,
} from "@/app/clubes/actions";

interface ClubeRow {
  id: string;
  nome: string;
  _count: { binomios: number };
}

export function ClubesManager({ clubes }: { clubes: ClubeRow[] }) {
  const [nome, setNome] = useState("");
  const [pending, startTransition] = useTransition();

  function adicionar() {
    if (!nome.trim()) return;
    startTransition(async () => {
      await criarClube(nome);
      setNome("");
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registo de clubes</CardTitle>
        <CardDescription>
          {clubes.length} {clubes.length === 1 ? "clube" : "clubes"} registados.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="nome">Nome do clube</Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Clube Canino de Lisboa"
              onKeyDown={(e) => e.key === "Enter" && adicionar()}
            />
          </div>
          <Button onClick={adicionar} disabled={!nome.trim() || pending}>
            <Plus /> Adicionar
          </Button>
        </div>

        {clubes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Ainda não há clubes. Adiciona o primeiro acima.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Binómios</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clubes.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Input
                      defaultValue={c.nome}
                      onBlur={(e) =>
                        e.target.value !== c.nome &&
                        renomearClube(c.id, e.target.value)
                      }
                      className="h-8"
                    />
                  </TableCell>
                  <TableCell>{c._count.binomios}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => apagarClube(c.id)}
                      aria-label={`Remover ${c.nome}`}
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
