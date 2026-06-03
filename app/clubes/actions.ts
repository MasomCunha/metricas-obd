"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

export async function criarClube(nome: string) {
  await prisma.clube.create({
    data: { nome: nome.trim() },
  });
  revalidatePath("/clubes");
  revalidatePath("/binomios");
  revalidatePath("/resultados");
}

export async function renomearClube(id: string, nome: string) {
  await prisma.clube.update({ where: { id }, data: { nome: nome.trim() } });
  revalidatePath("/clubes");
  revalidatePath("/binomios");
  revalidatePath("/resultados");
}

export async function apagarClube(id: string) {
  await prisma.clube.delete({ where: { id } });
  revalidatePath("/clubes");
  revalidatePath("/binomios");
  revalidatePath("/resultados");
}
