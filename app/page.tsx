import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { ProvasManager } from "@/components/provas/provas-manager";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const provas = await prisma.prova.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { inscricoes: true, juizes: true } } },
  });

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Provas</h1>
        <p className="text-sm text-muted-foreground">
          Cria e gere as provas de obediência. Cada prova tem os seus juízes,
          participantes (binómios), pontuações e campo da Classe 3.
        </p>
      </header>

      <ProvasManager
        provas={provas.map((p) => ({
          id: p.id,
          nome: p.nome,
          local: p.local,
          data: p.data ? p.data.toISOString() : null,
          inscricoes: p._count.inscricoes,
          juizes: p._count.juizes,
        }))}
      />

      <p className="text-sm text-muted-foreground">
        Gere os binómios em{" "}
        <Link href="/binomios" className="underline">
          Binómios
        </Link>{" "}
        e vê a agregação entre provas em{" "}
        <Link href="/resultados" className="underline">
          Resultados finais
        </Link>
        .
      </p>
    </main>
  );
}
