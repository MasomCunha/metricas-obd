"use client";

import { Select } from "@/components/ui/select";
import {
  NOTAS,
  formatarNota,
  media,
  pontosExercicio,
  type Classe,
} from "@/lib/obedience";
import type { MapaNotas } from "@/lib/agregacao";

export interface JuizGrid {
  id: string;
  nome: string;
}

function rotuloJuiz(juizes: JuizGrid[], i: number): string {
  return juizes[i]?.nome.trim() || `Juiz ${i + 1}`;
}

interface Props {
  classe: Classe;
  juizes: JuizGrid[]; // ordenados por `ordem`; o índice corresponde à posição em `notas`
  notas: MapaNotas; // nº do exercício -> uma nota por juiz (índice = ordem)
  onNota: (exNumero: number, juizId: string, valor: number | null) => void;
}

/** Grelha de notas por exercício (uma nota por juiz). */
export function ExerciciosGrid({ classe, juizes, notas, onNota }: Props) {
  const numJuizes = juizes.length;

  return (
    <div className="space-y-2">
      {classe.exercicios.map((ex) => {
        const arr = notas[ex.numero] ?? [];
        const m = media(arr);
        const pontos = pontosExercicio(ex.coeficiente, arr);
        return (
          <div key={ex.numero} className="space-y-2 rounded-lg border p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="text-sm">
                <span className="font-medium text-muted-foreground">
                  {ex.numero}.
                </span>{" "}
                {ex.nome}
              </div>
              <span className="shrink-0 rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                coef. {ex.coeficiente}
              </span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {juizes.map((juiz, i) => (
                  <div key={juiz.id} className="space-y-1">
                    {numJuizes > 1 && (
                      <label className="block text-[10px] uppercase tracking-wide text-muted-foreground">
                        {rotuloJuiz(juizes, i)}
                      </label>
                    )}
                    <Select
                      value={arr[i] ?? ""}
                      onValueChange={(v) =>
                        onNota(ex.numero, juiz.id, v === "" ? null : Number(v))
                      }
                      className="h-9 w-20 px-2"
                    >
                      <option value="">—</option>
                      {NOTAS.map((v) => (
                        <option key={v} value={v}>
                          {formatarNota(v)}
                        </option>
                      ))}
                    </Select>
                  </div>
                ))}
              </div>

              <div className="text-right text-sm tabular-nums">
                {numJuizes > 1 && (
                  <div className="text-xs text-muted-foreground">
                    Média: {m != null ? m.toLocaleString("pt-PT") : "—"}
                  </div>
                )}
                <div className="font-semibold">
                  {pontos != null
                    ? `${pontos.toLocaleString("pt-PT")} pts`
                    : "— pts"}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
