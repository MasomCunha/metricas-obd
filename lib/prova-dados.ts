// Formas serializáveis passadas do server (page) para o ProvaDashboard (client).

import type { CampoGerado, ClasseId } from "@/lib/prova-types";

export interface JuizDados {
  id: string;
  nome: string;
  ordem: number;
}

export interface BinomioDados {
  id: string;
  cao: string;
  dono: string;
  classe: ClasseId;
}

export interface NotaDados {
  exercicio: number;
  juizId: string;
  valor: number;
}

export interface ParticipanteDados {
  inscricaoId: string;
  binomio: BinomioDados;
  notas: NotaDados[];
  temperatura?: string | null;
  chuva?: boolean | null;
  horario?: string | null;
  hora?: number | null;
}

export interface ProvaDados {
  id: string;
  nome: string;
  campoC3: CampoGerado | null;
  juizes: JuizDados[];
  participantes: ParticipanteDados[];
  binomiosDisponiveis: BinomioDados[]; // binómios ainda não inscritos
}
