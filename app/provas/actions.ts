"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { MAX_JUIZES } from "@/lib/obedience";

function revalidarProva(provaId: string) {
  revalidatePath(`/provas/${provaId}`);
  revalidatePath("/resultados");
}

export async function criarProva(nome: string, data?: string | null) {
  const prova = await prisma.prova.create({
    data: {
      nome: nome.trim() || "Nova prova",
      data: data ? new Date(data) : null,
      juizes: { create: [{ nome: "", ordem: 0 }] },
    },
  });
  revalidatePath("/");
  return prova.id;
}

export async function renomearProva(id: string, nome: string) {
  await prisma.prova.update({ where: { id }, data: { nome: nome.trim() } });
  revalidatePath("/");
  revalidarProva(id);
}

export async function apagarProva(id: string) {
  await prisma.prova.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/resultados");
}

export async function setJuizes(provaId: string, n: number) {
  const total = Math.max(1, Math.min(MAX_JUIZES, n));
  const juizes = await prisma.juiz.findMany({
    where: { provaId },
    orderBy: { ordem: "asc" },
  });

  if (total > juizes.length) {
    const novos = Array.from({ length: total - juizes.length }, (_, i) => ({
      provaId,
      nome: "",
      ordem: juizes.length + i,
    }));
    await prisma.juiz.createMany({ data: novos });
  } else if (total < juizes.length) {
    // Remove os juízes em excesso (cascata apaga as notas associadas).
    const remover = juizes.slice(total).map((j) => j.id);
    await prisma.juiz.deleteMany({ where: { id: { in: remover } } });
  }
  revalidarProva(provaId);
}

export async function setNomeJuiz(juizId: string, nome: string, provaId: string) {
  await prisma.juiz.update({ where: { id: juizId }, data: { nome } });
  revalidarProva(provaId);
}

export async function inscrever(provaId: string, binomioId: string) {
  await prisma.inscricao.create({ data: { provaId, binomioId } });
  revalidarProva(provaId);
}

export async function removerInscricao(inscricaoId: string, provaId: string) {
  await prisma.inscricao.delete({ where: { id: inscricaoId } });
  revalidarProva(provaId);
}

export async function setNota(
  inscricaoId: string,
  exercicio: number,
  juizId: string,
  valor: number | null,
  provaId: string
) {
  if (valor == null) {
    await prisma.nota.deleteMany({
      where: { inscricaoId, exercicio, juizId },
    });
  } else {
    await prisma.nota.upsert({
      where: {
        inscricaoId_exercicio_juizId: { inscricaoId, exercicio, juizId },
      },
      create: { inscricaoId, exercicio, juizId, valor },
      update: { valor },
    });
  }
  revalidarProva(provaId);
}

export async function setCondicoes(
  inscricaoId: string,
  dados: {
    temperatura?: string | null;
    chuva?: boolean | null;
    horario?: string | null;
    hora?: number | null;
  },
  provaId: string
) {
  await prisma.inscricao.update({ where: { id: inscricaoId }, data: dados });
  revalidarProva(provaId);
}

export async function guardarCampoC3(provaId: string, campoC3: string) {
  await prisma.prova.update({ where: { id: provaId }, data: { campoC3 } });
  revalidarProva(provaId);
}
