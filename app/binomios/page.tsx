import { prisma } from "@/lib/prisma";
import { BinomiosManager } from "@/components/binomios/binomios-manager";

export const dynamic = "force-dynamic";

export default async function BinomiosPage() {
  const [binomios, clubes] = await Promise.all([
    prisma.binomio.findMany({
      orderBy: [{ classe: "asc" }, { cao: "asc" }],
    }),
    prisma.clube.findMany({ orderBy: { nome: "asc" } }),
  ]);

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 py-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Binómios</h1>
        <p className="text-sm text-muted-foreground">
          Registo partilhado de binómios (cão + dono + classe). São estes que se
          inscrevem em cada prova; a agregação entre provas usa este registo.
        </p>
      </header>

      <BinomiosManager binomios={binomios} clubes={clubes} />
    </main>
  );
}
