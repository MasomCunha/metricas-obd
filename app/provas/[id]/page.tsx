import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import type { CampoGerado, ClasseId } from "@/lib/prova-types";
import type { ProvaDados } from "@/lib/prova-dados";
import { ProvaDashboard } from "@/components/prova/prova-dashboard";

export const dynamic = "force-dynamic";

function parseCampoC3(json: string): CampoGerado | null {
  try {
    const parsed = JSON.parse(json);
    if (parsed && Array.isArray(parsed.elementos) && parsed.ringue) {
      return parsed as CampoGerado;
    }
  } catch {
    // ignora JSON inválido / formato antigo
  }
  return null; // ainda não foi gerado
}

export default async function ProvaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const prova = await prisma.prova.findUnique({
    where: { id },
    include: {
      juizes: { orderBy: { ordem: "asc" } },
      inscricoes: {
        include: { binomio: true, notas: true },
        orderBy: { id: "asc" },
      },
    },
  });

  if (!prova) notFound();

  const inscritos = new Set(prova.inscricoes.map((i) => i.binomioId));
  const todosBinomios = await prisma.binomio.findMany({
    orderBy: [{ classe: "asc" }, { cao: "asc" }],
  });

  const dados: ProvaDados = {
    id: prova.id,
    nome: prova.nome,
    campoC3: parseCampoC3(prova.campoC3),
    juizes: prova.juizes.map((j) => ({
      id: j.id,
      nome: j.nome,
      ordem: j.ordem,
    })),
    participantes: prova.inscricoes.map((i) => ({
      inscricaoId: i.id,
      binomio: {
        id: i.binomio.id,
        cao: i.binomio.cao,
        dono: i.binomio.dono,
        classe: i.binomio.classe as ClasseId,
      },
      notas: i.notas.map((n) => ({
        exercicio: n.exercicio,
        juizId: n.juizId,
        valor: n.valor,
      })),
      temperatura: i.temperatura,
      chuva: i.chuva,
      horario: i.horario,
      hora: i.hora,
    })),
    binomiosDisponiveis: todosBinomios
      .filter((b) => !inscritos.has(b.id))
      .map((b) => ({
        id: b.id,
        cao: b.cao,
        dono: b.dono,
        classe: b.classe as ClasseId,
      })),
  };

  return <ProvaDashboard dados={dados} />;
}
