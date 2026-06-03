// Gerador automático do Campo C3. Nesta fase é só da Classe 3: coloca cada
// exercício (com componente de campo) numa PARTIDA distinta — separadas entre
// si — e calcula os marcadores/linhas a partir das medidas oficiais
// (`EXERCICIOS_CAMPO_C3`), mantendo as distâncias EXATAS. Resultado não editável.

import {
  EXERCICIOS_CAMPO_C3,
  LADO_BOX,
  RINGUE,
  type ExercicioCampoC3,
} from "@/lib/campo-regulamento";
import type {
  CampoGerado,
  ElementoCampo,
  LinhaGerada,
  MarcadorGerado,
} from "@/lib/prova-types";

// ─── Geometria utilitária ────────────────────────────────────────────────────

interface Vec {
  dx: number;
  dy: number;
}
interface Pt {
  x: number;
  y: number;
}
interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function unit(ang: number): Vec {
  return { dx: Math.cos(ang), dy: Math.sin(ang) };
}

/** Perpendicular (rodada +90°). */
function perp(d: Vec): Vec {
  return { dx: -d.dy, dy: d.dx };
}

function add(p: Pt, d: Vec, len: number): Pt {
  return { x: p.x + d.dx * len, y: p.y + d.dy * len };
}

function randInRect(r: Rect): Pt {
  return {
    x: r.x0 + Math.random() * (r.x1 - r.x0),
    y: r.y0 + Math.random() * (r.y1 - r.y0),
  };
}

/** Um ponto (opcionalmente com raio r) cabe dentro de bounds? */
function cabe(p: Pt, r: number, b: Rect): boolean {
  return p.x - r >= b.x0 && p.x + r <= b.x1 && p.y - r >= b.y0 && p.y + r <= b.y1;
}

function dist2(a: Pt, b: Pt): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

// ─── Área útil (dentro da margem) ────────────────────────────────────────────

const m = RINGUE.margem;
const L = RINGUE.comprimento;
const W = RINGUE.largura;
// y cresce para baixo: y=m é o TOPO. Área [m, L-m] × [m, W-m].
const USAVEL: Rect = { x0: m, y0: m, x1: L - m, y1: W - m };

// ─── Geometria de cada exercício ─────────────────────────────────────────────

interface Geom {
  marcadores: MarcadorGerado[];
  linhas: LinhaGerada[];
  caixa?: { x: number; y: number; lado: number };
  circulo?: { x: number; y: number; raio: number };
  /** Todos os pontos que têm de caber na área útil (com raio associado). */
  limites: { p: Pt; r: number }[];
}

/**
 * Constrói a geometria de um exercício dada a partida e a direção do envio.
 * Devolve null quando a configuração não cabe na área útil.
 */
function construir(ex: ExercicioCampoC3, start: Pt, dir: Vec): Geom | null {
  const marcadores: MarcadorGerado[] = [];
  const linhas: LinhaGerada[] = [];
  const limites: { p: Pt; r: number }[] = [{ p: start, r: 0.6 }];
  let caixa: Geom["caixa"];
  let circulo: Geom["circulo"];

  const fim = add(start, dir, ex.distancia);

  switch (ex.tipo) {
    case "box": {
      caixa = { x: fim.x, y: fim.y, lado: LADO_BOX };
      limites.push({ p: fim, r: LADO_BOX / 2 });
      linhas.push({
        tipo: "envio",
        x1: start.x,
        y1: start.y,
        x2: fim.x,
        y2: fim.y,
        rotulo: `${ex.distancia} m`,
      });
      if (ex.circulo) {
        const r = ex.circulo.raio;
        const p1 = add(fim, perp(dir), ex.circulo.distancia);
        const p2 = add(fim, perp(dir), -ex.circulo.distancia);
        const circ = cabe(p1, r, USAVEL) ? p1 : cabe(p2, r, USAVEL) ? p2 : null;
        if (!circ) return null;
        circulo = { x: circ.x, y: circ.y, raio: r };
        limites.push({ p: circ, r });
        linhas.push({
          tipo: "perpendicular",
          x1: fim.x,
          y1: fim.y,
          x2: circ.x,
          y2: circ.y,
          rotulo: `${ex.circulo.distancia} m (90°)`,
        });
      }
      break;
    }
    case "cones": {
      marcadores.push({ x: fim.x, y: fim.y, tipo: "cone", rotulo: "cone / barril" });
      limites.push({ p: fim, r: 0.6 });
      linhas.push({
        tipo: "envio",
        x1: start.x,
        y1: start.y,
        x2: fim.x,
        y2: fim.y,
        rotulo: `${ex.distancia} m`,
      });
      break;
    }
    case "recall": {
      limites.push({ p: fim, r: 0.6 });
      const sep = ex.paragens?.separacao ?? 10;
      const par1 = add(start, dir, ex.distancia - 2 * sep);
      const par2 = add(start, dir, ex.distancia - sep);
      marcadores.push({ x: par1.x, y: par1.y, tipo: "paragem", rotulo: "paragem 1" });
      marcadores.push({ x: par2.x, y: par2.y, tipo: "paragem", rotulo: "paragem 2" });
      limites.push({ p: par1, r: 0.6 }, { p: par2, r: 0.6 });
      linhas.push({
        tipo: "recall",
        x1: start.x,
        y1: start.y,
        x2: fim.x,
        y2: fim.y,
        rotulo: `${ex.distancia} m`,
      });
      break;
    }
    case "posicoes": {
      limites.push({ p: fim, r: 0.6 });
      const rotulos = ["em pé", "sentado", "deitado"];
      const n = ex.marcas ?? 3;
      for (let i = 1; i <= n; i++) {
        const p = add(start, dir, (ex.distancia * i) / (n + 1));
        marcadores.push({
          x: p.x,
          y: p.y,
          tipo: "marca",
          rotulo: rotulos[i - 1] ?? `marca ${i}`,
        });
        limites.push({ p, r: 0.6 });
      }
      linhas.push({
        tipo: "percurso",
        x1: start.x,
        y1: start.y,
        x2: fim.x,
        y2: fim.y,
        rotulo: `${ex.distancia} m`,
      });
      break;
    }
    case "direcional": {
      marcadores.push({ x: fim.x, y: fim.y, tipo: "cone", rotulo: "cone" });
      limites.push({ p: fim, r: 0.6 });
      linhas.push({
        tipo: "envio",
        x1: start.x,
        y1: start.y,
        x2: fim.x,
        y2: fim.y,
        rotulo: `${ex.distancia} m`,
      });
      const off = ex.objetosLaterais?.offset ?? 5;
      const oEsq = add(fim, perp(dir), off);
      const oDir = add(fim, perp(dir), -off);
      for (const o of [oEsq, oDir]) {
        marcadores.push({ x: o.x, y: o.y, tipo: "objeto", rotulo: "objeto" });
        limites.push({ p: o, r: 0.6 });
        linhas.push({
          tipo: "perpendicular",
          x1: fim.x,
          y1: fim.y,
          x2: o.x,
          y2: o.y,
          rotulo: `${off} m`,
        });
      }
      break;
    }
    case "discriminacao": {
      marcadores.push({ x: fim.x, y: fim.y, tipo: "objeto", rotulo: "objetos" });
      limites.push({ p: fim, r: 0.8 });
      linhas.push({
        tipo: "envio",
        x1: start.x,
        y1: start.y,
        x2: fim.x,
        y2: fim.y,
        rotulo: `${ex.distancia} m`,
      });
      break;
    }
    case "controlo": {
      marcadores.push({ x: fim.x, y: fim.y, tipo: "cao", rotulo: "ponto do cão" });
      limites.push({ p: fim, r: 0.6 });
      linhas.push({
        tipo: "envio",
        x1: start.x,
        y1: start.y,
        x2: fim.x,
        y2: fim.y,
        rotulo: `${ex.distancia} m`,
      });
      break;
    }
  }

  if (!limites.every((l) => cabe(l.p, l.r, USAVEL))) return null;
  return { marcadores, linhas, caixa, circulo, limites };
}

// ─── Colocação com partidas distintas ────────────────────────────────────────

const SEP_NIVEIS = [6, 4, 2, 0]; // separação mínima entre partidas (m), com fallback

function colocar(ex: ExercicioCampoC3, partidas: Pt[]): ElementoCampo | null {
  for (const sepMin of SEP_NIVEIS) {
    const sep2 = sepMin * sepMin;
    for (let t = 0; t < 120; t++) {
      const start = randInRect(USAVEL);
      if (partidas.some((p) => dist2(p, start) < sep2)) continue;
      const dir = unit(Math.random() * Math.PI * 2);
      const geom = construir(ex, start, dir);
      if (!geom) continue;
      return {
        exercicio: ex.exercicio,
        nome: ex.nome,
        tipo: ex.tipo,
        partida: { x: start.x, y: start.y },
        marcadores: geom.marcadores,
        linhas: geom.linhas,
        caixa: geom.caixa,
        circulo: geom.circulo,
      };
    }
  }
  return null;
}

// ─── API ─────────────────────────────────────────────────────────────────────

/** Gera um campo C3 aleatório válido (partidas distintas; nunca devolve vazio). */
export function gerarCampo(): CampoGerado {
  const elementos: ElementoCampo[] = [];
  const partidas: Pt[] = [];
  for (const ex of EXERCICIOS_CAMPO_C3) {
    const el = colocar(ex, partidas);
    if (el) {
      elementos.push(el);
      partidas.push(el.partida);
    }
  }
  return { ringue: { ...RINGUE }, elementos };
}
