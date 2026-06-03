"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Wand2 } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { gerarCampo } from "@/lib/campo-c3";
import {
  COR_C3,
  EXERCICIOS_CAMPO_C3,
  type ExercicioCampoC3,
} from "@/lib/campo-regulamento";
import type {
  CampoGerado,
  ElementoCampo,
  LinhaGerada,
  MarcadorGerado,
} from "@/lib/prova-types";
import type { ProvaDados } from "@/lib/prova-dados";
import { guardarCampoC3 } from "@/app/provas/actions";

const PAD = 4; // moldura (m) à volta do ringue, para rótulos

export function TabCampoC3({ dados }: { dados: ProvaDados }) {
  const [campo, setCampo] = useState<CampoGerado | null>(dados.campoC3);
  const [pending, startTransition] = useTransition();

  function gerar() {
    const novo = gerarCampo();
    setCampo(novo);
    startTransition(() => {
      guardarCampoC3(dados.id, JSON.stringify(novo));
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Campo da Classe 3 — gerado automaticamente</CardTitle>
        <CardDescription>
          Diagrama à escala do ringue (25 × 40 m), com os exercícios da Classe 3
          nas distâncias oficiais. Cada exercício parte de um sítio diferente.
          Não editável — usa o botão para gerar um layout diferente.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Legenda />
          <Button onClick={gerar} disabled={pending}>
            <Wand2 /> {campo ? "Gerar novo campo" : "Gerar campo"}
          </Button>
        </div>

        {campo && campo.elementos.length > 0 ? (
          <>
            <div className="overflow-hidden rounded-lg border bg-green-50">
              <CampoSvg campo={campo} />
            </div>
            <DistanciasOficiais />
          </>
        ) : (
          <div className="rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
            Ainda não há campo gerado. Clica em <strong>Gerar campo</strong> para
            montar o ringue automaticamente com base no regulamento.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Legenda() {
  return (
    <div className="flex flex-wrap gap-3 text-sm">
      <span className="flex items-center gap-1.5">
        <span
          className="size-3 rounded-full"
          style={{ backgroundColor: COR_C3 }}
        />
        Classe 3
      </span>
    </div>
  );
}

function medidasTexto(def: ExercicioCampoC3): string {
  const partes: string[] = [`envio ${def.distancia} m`];
  if (def.marcas) partes.push(`${def.marcas} marcas`);
  if (def.paragens) partes.push(`2 paragens a ${def.paragens.separacao} m`);
  if (def.circulo)
    partes.push(
      `círculo Ø${def.circulo.raio * 2} m a ${def.circulo.distancia} m (90°)`
    );
  if (def.objetosLaterais)
    partes.push(`2 objetos a ±${def.objetosLaterais.offset} m`);
  return partes.join(" · ");
}

function DistanciasOficiais() {
  return (
    <div className="space-y-1 text-xs text-muted-foreground">
      <p className="font-medium text-foreground">Distâncias oficiais (Classe 3)</p>
      {EXERCICIOS_CAMPO_C3.map((def) => (
        <p key={def.exercicio}>
          <strong>
            {def.exercicio} {def.nome}:
          </strong>{" "}
          {medidasTexto(def)}
        </p>
      ))}
    </div>
  );
}

function CampoSvg({ campo }: { campo: CampoGerado }) {
  const { comprimento: L, largura: W, margem: m } = campo.ringue;
  // viewBox em metros, com moldura PAD para os rótulos.
  return (
    <svg
      viewBox={`0 0 ${L + PAD * 2} ${W + PAD * 2}`}
      className="w-full select-none"
    >
      <g transform={`translate(${PAD} ${PAD})`}>
        {/* Ringue */}
        <rect
          x={0}
          y={0}
          width={L}
          height={W}
          fill="#f0fdf4"
          stroke="#16a34a"
          strokeWidth={0.25}
        />
        {/* Margem de 5 m */}
        <rect
          x={m}
          y={m}
          width={L - 2 * m}
          height={W - 2 * m}
          fill="none"
          stroke="#16a34a"
          strokeWidth={0.12}
          strokeDasharray="0.8 0.6"
          opacity={0.7}
        />
        {/* Rótulos das dimensões */}
        <text x={L / 2} y={-1.2} textAnchor="middle" fontSize={1.4} fill="#15803d">
          {L} m
        </text>
        <text
          x={-1.5}
          y={W / 2}
          textAnchor="middle"
          fontSize={1.4}
          fill="#15803d"
          transform={`rotate(-90 ${-1.5} ${W / 2})`}
        >
          {W} m
        </text>

        {campo.elementos.map((el) => (
          <ElementoSvg key={el.exercicio} el={el} />
        ))}
      </g>
    </svg>
  );
}

function LinhaSvg({ ln }: { ln: LinhaGerada }) {
  const dash =
    ln.tipo === "envio"
      ? "0.5 0.5"
      : ln.tipo === "perpendicular"
        ? "0.4 0.4"
        : ln.tipo === "percurso"
          ? "0.7 0.4"
          : undefined; // recall: sólida
  const width =
    ln.tipo === "perpendicular" ? 0.1 : ln.tipo === "recall" ? 0.18 : 0.12;
  const cor = ln.tipo === "recall" ? COR_C3 : "#6b7280";

  const mx = (ln.x1 + ln.x2) / 2;
  const my = (ln.y1 + ln.y2) / 2;
  const angDeg = (Math.atan2(ln.y2 - ln.y1, ln.x2 - ln.x1) * 180) / Math.PI;
  // Mantém o texto sempre legível (não de cabeça para baixo).
  const angTxt = angDeg > 90 || angDeg < -90 ? angDeg + 180 : angDeg;

  return (
    <g>
      <line
        x1={ln.x1}
        y1={ln.y1}
        x2={ln.x2}
        y2={ln.y2}
        stroke={cor}
        strokeWidth={width}
        strokeDasharray={dash}
      />
      {ln.rotulo && (
        <text
          x={mx}
          y={my - 0.5}
          textAnchor="middle"
          fontSize={1}
          fill="#374151"
          transform={`rotate(${angTxt} ${mx} ${my})`}
        >
          {ln.rotulo}
        </text>
      )}
    </g>
  );
}

function MarcadorSvg({ mk }: { mk: MarcadorGerado }) {
  const { x, y, tipo, rotulo } = mk;
  let glyph: ReactNode;
  switch (tipo) {
    case "paragem":
      glyph = (
        <rect
          x={x - 0.6}
          y={y - 0.6}
          width={1.2}
          height={1.2}
          fill={COR_C3}
          opacity={0.85}
        />
      );
      break;
    case "objeto":
      glyph = (
        <rect x={x - 0.45} y={y - 0.45} width={0.9} height={0.9} fill="#374151" />
      );
      break;
    case "cone":
      glyph = (
        <polygon
          points={`${x},${y - 0.7} ${x - 0.55},${y + 0.5} ${x + 0.55},${y + 0.5}`}
          fill="#ea580c"
        />
      );
      break;
    case "marca":
      glyph = (
        <circle
          cx={x}
          cy={y}
          r={0.55}
          fill="none"
          stroke={COR_C3}
          strokeWidth={0.18}
        />
      );
      break;
    case "cao":
    case "ponto":
    default:
      glyph = <circle cx={x} cy={y} r={0.6} fill="#111827" />;
      break;
  }
  return (
    <g>
      {glyph}
      {rotulo && (
        <text x={x} y={y + 1.5} textAnchor="middle" fontSize={0.85} fill="#6b7280">
          {rotulo}
        </text>
      )}
    </g>
  );
}

function ElementoSvg({ el }: { el: ElementoCampo }) {
  return (
    <g>
      {/* Linhas (envio / recall / percurso / perpendiculares) */}
      {el.linhas.map((ln, i) => (
        <LinhaSvg key={`ln-${i}`} ln={ln} />
      ))}

      {/* Box 3×3 (3.6) */}
      {el.caixa && (
        <rect
          x={el.caixa.x - el.caixa.lado / 2}
          y={el.caixa.y - el.caixa.lado / 2}
          width={el.caixa.lado}
          height={el.caixa.lado}
          fill="none"
          stroke={COR_C3}
          strokeWidth={0.25}
        />
      )}

      {/* Círculo (3.6) */}
      {el.circulo && (
        <circle
          cx={el.circulo.x}
          cy={el.circulo.y}
          r={el.circulo.raio}
          fill="none"
          stroke={COR_C3}
          strokeWidth={0.15}
          strokeDasharray="0.6 0.4"
        />
      )}

      {/* Marcadores */}
      {el.marcadores.map((mk, i) => (
        <MarcadorSvg key={`mk-${i}`} mk={mk} />
      ))}

      {/* Partida (condutor) + etiqueta do exercício */}
      <circle cx={el.partida.x} cy={el.partida.y} r={0.6} fill={COR_C3} />
      <text
        x={el.partida.x}
        y={el.partida.y - 1.1}
        textAnchor="middle"
        fontSize={1.05}
        fontWeight="600"
        fill="#111827"
      >
        {el.exercicio} {el.nome.split("(")[0].trim()}
      </text>
    </g>
  );
}
