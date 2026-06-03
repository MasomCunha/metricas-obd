"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import type { ClasseId } from "@/lib/prova-types";

export async function criarBinomio(dados: {
  cao: string;
  dono: string;
  classe: ClasseId;
  clubeId?: string | null;
}) {
  await prisma.binomio.create({
    data: {
      cao: dados.cao.trim(),
      dono: dados.dono.trim(),
      classe: dados.classe,
      clubeId: dados.clubeId || null,
    },
  });
  revalidatePath("/binomios");
  revalidatePath("/resultados");
}

export async function atualizarBinomio(
  id: string,
  patch: { cao?: string; dono?: string; classe?: ClasseId; clubeId?: string | null }
) {
  const data = {
    ...patch,
    ...(patch.clubeId !== undefined ? { clubeId: patch.clubeId || null } : {}),
  };
  await prisma.binomio.update({ where: { id }, data });
  revalidatePath("/binomios");
  revalidatePath("/resultados");
}

export async function apagarBinomio(id: string) {
  await prisma.binomio.delete({ where: { id } });
  revalidatePath("/binomios");
  revalidatePath("/resultados");
}
