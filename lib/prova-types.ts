// Tipos do ESTADO da prova (entidades editáveis).
// Separados de `lib/obedience.ts`, que detém as REGRAS de domínio.

export type ClasseId = "1" | "2" | "3";

/** Um juiz. Se `nome` estiver vazio, a UI mostra "Juiz N". */
export interface Juiz {
  id: string;
  nome: string;
}

/** Um participante da prova (cão + dono numa dada classe). */
export interface Participante {
  id: string;
  cao: string;
  dono: string;
  classe: ClasseId;
}

// Notas de um participante: nº do exercício -> uma nota (ou null) por juiz.
// O índice no array corresponde ao índice do juiz na lista `Prova.juizes`.
export type NotasParticipante = Record<number, (number | null)[]>;

// ─── Campo C3 (diagrama do ringue gerado automaticamente) ────────────────────
// Nesta fase o diagrama é só da Classe 3. Coordenadas em metros, no referencial
// do ringue (0..comprimento × 0..largura).

import type { TipoCampoC3 } from "@/lib/campo-regulamento";

export interface MarcadorGerado {
  x: number;
  y: number;
  rotulo?: string;
  tipo?: "ponto" | "marca" | "cone" | "objeto" | "paragem" | "cao";
}

export interface LinhaGerada {
  tipo: "envio" | "recall" | "percurso" | "perpendicular";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  rotulo?: string;
}

// Um exercício C3 colocado no campo: ponto de partida + marcadores/linhas e,
// quando aplicável, a box (3×3) e o círculo (3.6).
export interface ElementoCampo {
  exercicio: string; // "3.6"
  nome: string;
  tipo: TipoCampoC3;
  partida: { x: number; y: number };
  marcadores: MarcadorGerado[];
  linhas: LinhaGerada[];
  caixa?: { x: number; y: number; lado: number };
  circulo?: { x: number; y: number; raio: number };
}

export interface CampoGerado {
  ringue: { largura: number; comprimento: number; margem: number };
  elementos: ElementoCampo[];
}
