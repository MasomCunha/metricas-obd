import { prisma } from "@/lib/prisma";
import { ClubesManager } from "@/components/clubes/clubes-manager";

export const dynamic = "force-dynamic";

export default async function ClubesPage() {
  const clubes = await prisma.clube.findMany({
    orderBy: { nome: "asc" },
    include: { _count: { select: { binomios: true } } },
  });

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Clubes</h1>
        <p className="text-sm text-muted-foreground">
          Registo de clubes. Os binómios podem ser associados a um clube.
        </p>
      </header>

      <ClubesManager clubes={clubes} />
    </main>
  );
}
