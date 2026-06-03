"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Users, ClipboardList, Trophy, LayoutDashboard } from "lucide-react";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import type { ProvaDados } from "@/lib/prova-dados";
import { renomearProva } from "@/app/provas/actions";
import { TabParticipantes } from "@/components/prova/tab-participantes";
import { TabPontuacoes } from "@/components/prova/tab-pontuacoes";
import { TabResultados } from "@/components/prova/tab-resultados";
import { TabCampoC3 } from "@/components/prova/tab-campo-c3";

export function ProvaDashboard({ dados }: { dados: ProvaDados }) {
  const [tab, setTab] = useState("participantes");

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 py-8">
      <header className="space-y-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Todas as provas
        </Link>
        <Input
          defaultValue={dados.nome}
          onBlur={(e) =>
            e.target.value.trim() &&
            e.target.value !== dados.nome &&
            renomearProva(dados.id, e.target.value)
          }
          className="h-auto max-w-md border-0 px-0 text-2xl font-bold shadow-none focus-visible:ring-0"
          aria-label="Nome da prova"
        />
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex h-auto flex-wrap">
          <TabsTrigger value="participantes">
            <Users /> Participantes
          </TabsTrigger>
          <TabsTrigger value="pontuacoes">
            <ClipboardList /> Pontuações
          </TabsTrigger>
          <TabsTrigger value="resultados">
            <Trophy /> Resultados
          </TabsTrigger>
          <TabsTrigger value="campo">
            <LayoutDashboard /> Campo C3
          </TabsTrigger>
        </TabsList>

        <TabsContent value="participantes">
          <TabParticipantes dados={dados} />
        </TabsContent>
        <TabsContent value="pontuacoes">
          <TabPontuacoes dados={dados} />
        </TabsContent>
        <TabsContent value="resultados">
          <TabResultados dados={dados} />
        </TabsContent>
        <TabsContent value="campo">
          <TabCampoC3 dados={dados} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
