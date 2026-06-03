"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Trash2, ArrowRight } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { criarProva, apagarProva } from "@/app/provas/actions";

interface ProvaRow {
  id: string;
  nome: string;
  local: string | null;
  data: string | null;
  inscricoes: number;
  juizes: number;
}

const formatarData = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export function ProvasManager({ provas }: { provas: ProvaRow[] }) {
  const [nome, setNome] = useState("");
  const [data, setData] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function criar() {
    if (!nome.trim()) return;
    startTransition(async () => {
      const id = await criarProva(nome, data || null);
      setNome("");
      setData("");
      router.push(`/provas/${id}`);
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Nova prova</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="nova-prova-nome">Nome</Label>
              <Input
                id="nova-prova-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Prova da Póvoa"
                onKeyDown={(e) => e.key === "Enter" && criar()}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nova-prova-data">Data</Label>
              <Input
                id="nova-prova-data"
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && criar()}
              />
            </div>
            <Button onClick={criar} disabled={!nome.trim() || pending}>
              <Plus /> Criar prova
            </Button>
          </div>
        </CardContent>
      </Card>

      {provas.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Ainda não há provas. Cria a primeira acima.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {provas.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center justify-between gap-3 py-4">
                <div>
                  <Link
                    href={`/provas/${p.id}`}
                    className="font-medium hover:underline"
                  >
                    {p.nome}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {p.data ? `${formatarData(p.data)} · ` : ""}
                    {p.inscricoes}{" "}
                    {p.inscricoes === 1 ? "participante" : "participantes"} ·{" "}
                    {p.juizes} {p.juizes === 1 ? "juiz" : "juízes"}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Link
                    href={`/provas/${p.id}`}
                    aria-label="Abrir prova"
                    className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
                  >
                    <ArrowRight />
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => apagarProva(p.id)}
                    aria-label={`Apagar ${p.nome}`}
                  >
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
