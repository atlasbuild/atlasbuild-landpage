/**
 * Formas da nuvem de pontos. Tudo é calculado em código, sem imagem nem modelo 3D.
 * Coordenadas de -1 a 1, com y para baixo e z positivo na direção de quem olha.
 */
export const SHAPES = [
  "globe",
  "sheet",
  "network",
  "loop",
  "docs",
  "card",
  "window",
  "flow",
  "bubble",
  "bars",
  "legacy",
  "spark",
  "check",
  "question",
  "route",
] as const;
export type Shape = (typeof SHAPES)[number];

/** x, y, z, cor, brilho, posição na rota (-1 = parado). */
export const FLOATS_PER_POINT = 6;

const CREAM = 0;
const GOLD = 1;
const GREEN = 2;
const EMBER = 3;
const TAU = Math.PI * 2;

type Point = [x: number, y: number, z: number];
type Style = {
  color?: number;
  glow?: number;
  thick?: number;
  flow?: boolean;
  weight?: number;
};

/** Sorteio com semente: a mesma forma sai igual toda vez. */
export function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Sketch {
  private parts: {
    weight: number;
    at: (u: number, v: number) => Point;
    style: Style;
  }[] = [];

  /** Curva qualquer; `length` define quantos pontos ela recebe. */
  path(at: (u: number) => Point, length: number, style: Style = {}) {
    this.parts.push({ at, weight: length * (style.weight ?? 1), style });
    return this;
  }

  line([ax, ay, az]: Point, [bx, by, bz]: Point, style?: Style) {
    return this.path(
      (u) => [ax + (bx - ax) * u, ay + (by - ay) * u, az + (bz - az) * u],
      Math.hypot(bx - ax, by - ay, bz - az),
      style,
    );
  }

  arc(x: number, y: number, r: number, from = 0, to = TAU, style?: Style) {
    return this.path(
      (u) => {
        const a = from + (to - from) * u;
        return [x + Math.cos(a) * r, y + Math.sin(a) * r, 0];
      },
      Math.abs(to - from) * r,
      style,
    );
  }

  box(x: number, y: number, w: number, h: number, z = 0, style?: Style) {
    return this.line([x, y, z], [x + w, y, z], style)
      .line([x + w, y, z], [x + w, y + h, z], style)
      .line([x + w, y + h, z], [x, y + h, z], style)
      .line([x, y + h, z], [x, y, z], style);
  }

  fill(x: number, y: number, w: number, h: number, z = 0, style: Style = {}) {
    this.parts.push({
      at: (u, v) => [x + w * u, y + h * v, z],
      weight: w * h * 14 * (style.weight ?? 1),
      style: { thick: 0.004, ...style },
    });
    return this;
  }

  dot(x: number, y: number, r: number, z = 0, style: Style = {}) {
    this.parts.push({
      at: (u, v) => {
        const d = Math.sqrt(v) * r;
        return [x + Math.cos(u * TAU) * d, y + Math.sin(u * TAU) * d, z];
      },
      weight: r * 6 * (style.weight ?? 1),
      style: { thick: 0.004, ...style },
    });
    return this;
  }

  build(count: number, seed: number) {
    const next = random(seed);
    const ends: number[] = [];
    let total = 0;
    for (const part of this.parts) ends.push((total += part.weight));
    const data = new Float32Array(count * FLOATS_PER_POINT);
    for (let i = 0; i < count; i++) {
      const pick = next() * total;
      const part = this.parts[ends.findIndex((end) => pick <= end)];
      const { color = CREAM, glow = 1, thick = 0.012, flow } = part.style;
      const u = next();
      const [x, y, z] = part.at(u, next());
      // Soma de dois sorteios: mais denso no traço, disperso na borda.
      const spread = () => (next() + next() - 1) * thick * 1.6;
      data.set(
        [x + spread(), y + spread(), z + spread(), color, glow, flow ? u : -1],
        i * FLOATS_PER_POINT,
      );
    }
    return data;
  }
}

function onSphere(lat: number, lon: number, r: number): Point {
  return [
    Math.cos(lat) * Math.sin(lon) * r,
    -Math.sin(lat) * r,
    Math.cos(lat) * Math.cos(lon) * r,
  ];
}

const DRAW: Record<Shape, (s: Sketch) => void> = {
  globe(s) {
    const r = 0.94;
    for (let i = 0; i < 12; i++) {
      const lon = (i / 12) * TAU;
      s.path((u) => onSphere((u - 0.5) * Math.PI, lon, r), 1.5, { glow: 0.42 });
    }
    for (let i = -3; i <= 3; i++) {
      const lat = (i / 8) * Math.PI;
      s.path((u) => onSphere(lat, u * TAU, r), Math.cos(lat) * 3.4, {
        glow: 0.42,
      });
    }
    // Rotas entre cidades imaginárias: os agentes trabalhando.
    const next = random(11);
    for (let i = 0; i < 11; i++) {
      const a = onSphere((next() - 0.5) * 2, next() * TAU, 1);
      const b = onSphere((next() - 0.5) * 2, next() * TAU, 1);
      s.path(
        (u) => {
          const p = a.map((v, k) => v + (b[k] - v) * u) as Point;
          const d = Math.max(Math.hypot(...p), 0.2);
          const h = r * (1 + Math.sin(u * Math.PI) * 0.16);
          return p.map((v) => (v / d) * h) as Point;
        },
        1.9,
        { color: GOLD, flow: true, thick: 0.007 },
      );
      for (const [x, y, z] of [a, b])
        s.dot(x * r, y * r, 0.026, z * r, { color: GOLD, weight: 1.6 });
    }
  },

  sheet(s) {
    const cols = 5;
    const rows = 8;
    const w = 1.8 / cols;
    const h = 1.5 / rows;
    const next = random(5);
    for (let c = 0; c <= cols; c++)
      s.line([-0.9 + c * w, -0.75, 0], [-0.9 + c * w, 0.75, 0], { glow: 0.3 });
    for (let r = 0; r <= rows; r++)
      s.line([-0.9, -0.75 + r * h, 0], [0.9, -0.75 + r * h, 0], { glow: 0.3 });
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const wrong = (r * 3 + c * 5) % 13 === 4;
        const head = r === 0;
        s.fill(
          -0.86 + c * w,
          -0.75 + r * h + h * 0.34,
          w * (0.35 + next() * 0.45),
          h * 0.32,
          wrong ? 0.32 : 0,
          {
            color: wrong ? EMBER : head ? GOLD : CREAM,
            glow: wrong || head ? 1.1 : 0.6,
            weight: 2,
          },
        );
      }
  },

  network(s) {
    const nodes = 7;
    s.arc(0, 0, 0.2, 0, TAU, { color: GOLD }).dot(0, 0, 0.09, 0, {
      color: GOLD,
      weight: 2,
    });
    for (let i = 0; i < nodes; i++) {
      const a = (i / nodes) * TAU - 0.5;
      const z = i % 2 ? 0.28 : -0.28;
      const x = Math.cos(a) * 0.78;
      const y = Math.sin(a) * 0.74;
      s.line([Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0], [x, y, z], {
        color: i % 3 ? GOLD : GREEN,
        flow: true,
        thick: 0.007,
        weight: 1.3,
      });
      s.box(x - 0.13, y - 0.09, 0.26, 0.18, z, { glow: 0.8, thick: 0.008 });
      s.fill(x - 0.08, y - 0.025, 0.11, 0.05, z, { glow: 0.8, weight: 3 });
    }
  },

  loop(s) {
    for (const r of [0.72, 0.76])
      s.arc(0, 0, r, 0, TAU, { color: GOLD, flow: true, thick: 0.01 });
    s.arc(0, 0, 0.94, 0, TAU, { glow: 0.22 });
    s.arc(0, 0, 0.5, 0, TAU, { glow: 0.22 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU - Math.PI / 2;
      const x = Math.cos(a) * 0.74;
      const y = Math.sin(a) * 0.74;
      const color = i === 3 ? GREEN : CREAM;
      s.dot(x, y, 0.075, 0, { color, weight: 2 });
      s.arc(x, y, 0.13, 0, TAU, { color, glow: 0.7, thick: 0.006 });
    }
  },

  docs(s) {
    for (let i = 0; i < 3; i++) {
      const x = -0.72 + i * 0.26;
      const y = -0.8 + i * 0.14;
      const z = -0.45 + i * 0.45;
      const glow = 0.3 + i * 0.3;
      s.box(x, y, 0.92, 1.3, z, { glow });
      for (let l = 0; l < 8; l++)
        s.fill(x + 0.1, y + 0.14 + l * 0.14, l % 3 ? 0.7 : 0.45, 0.035, z, {
          glow,
          color: i === 2 && l === 4 ? GOLD : CREAM,
          weight: i === 2 && l === 4 ? 6 : 1.6,
        });
    }
  },

  card(s) {
    s.box(-0.9, -0.56, 1.8, 1.12, 0, { glow: 0.9 });
    s.fill(-0.9, -0.36, 1.8, 0.17, 0, { glow: 0.4 });
    s.box(-0.74, -0.06, 0.26, 0.2, 0, { color: GOLD });
    s.fill(-0.7, -0.02, 0.18, 0.12, 0, { color: GOLD, weight: 2 });
    for (let g = 0; g < 4; g++)
      for (let d = 0; d < 4; d++)
        s.dot(-0.7 + g * 0.38 + d * 0.07, 0.32, 0.022, 0, { weight: 2 });
    s.path((u) => [-1 + 2 * u, 0.78 + Math.sin(u * TAU) * 0.06, 0.3], 2, {
      color: GREEN,
      flow: true,
      thick: 0.008,
    });
  },

  window(s) {
    s.box(-0.95, -0.7, 1.9, 1.4, 0, { glow: 0.9 });
    s.line([-0.95, -0.52, 0], [0.95, -0.52, 0], { glow: 0.6 });
    s.line([-0.5, -0.52, 0], [-0.5, 0.7, 0], { glow: 0.5 });
    [EMBER, GOLD, GREEN].forEach((color, i) =>
      s.dot(-0.86 + i * 0.09, -0.61, 0.025, 0, { color, weight: 2 }),
    );
    for (let i = 0; i < 6; i++)
      s.fill(-0.86, -0.38 + i * 0.16, i % 2 ? 0.18 : 0.26, 0.04, 0, {
        color: i === 1 ? GOLD : CREAM,
        glow: 0.7,
        weight: 2,
      });
    for (let i = 0; i < 3; i++)
      s.box(-0.4 + i * 0.44, -0.4, 0.38, 0.28, 0.12, { glow: 0.6 });
    s.path((u) => [-0.38 + u * 1.22, 0.5 - u * u * 0.42, 0.12], 1.4, {
      color: GOLD,
      flow: true,
    });
    s.line([-0.4, 0.56, 0], [0.86, 0.56, 0], { glow: 0.5 });
  },

  flow(s) {
    for (const y of [-0.55, 0, 0.55]) {
      s.box(-0.95, y - 0.12, 0.4, 0.24, 0, { glow: 0.8 });
      s.fill(-0.88, y - 0.025, 0.22, 0.05, 0, { weight: 3 });
      const bend = (from: number, to: number, x: number) => (u: number) => {
        const e = u * u * (3 - 2 * u);
        return [x + u * 0.36, from + (to - from) * e, 0] as Point;
      };
      s.path(bend(y, 0, -0.55), 0.8, { color: GOLD, flow: true });
      s.path(bend(0, y * 0.7, 0.19), 0.8, { color: GREEN, flow: true });
      s.dot(0.68, y * 0.7, 0.1, 0, { color: GREEN, glow: 0.8 });
    }
    s.box(-0.19, -0.19, 0.38, 0.38, 0.1, { color: GOLD });
    s.dot(0, 0, 0.09, 0.1, { color: GOLD, weight: 2 });
  },

  bubble(s) {
    s.box(-0.9, -0.7, 1.25, 0.58, -0.1, { glow: 0.8 });
    s.line([-0.7, -0.12, -0.1], [-0.82, 0.06, -0.1], { glow: 0.8 });
    s.line([-0.82, 0.06, -0.1], [-0.5, -0.12, -0.1], { glow: 0.8 });
    s.fill(-0.76, -0.55, 0.9, 0.055, -0.1, { glow: 0.7, weight: 2 });
    s.fill(-0.76, -0.38, 0.62, 0.055, -0.1, { glow: 0.7, weight: 2 });
    s.box(-0.3, 0.16, 1.2, 0.52, 0.25, { color: GOLD });
    for (let i = 0; i < 3; i++)
      s.dot(0.1 + i * 0.2, 0.42, 0.055, 0.25, { color: GOLD, weight: 2 });
  },

  bars(s) {
    [0.35, 0.5, 0.42, 0.7, 0.62, 0.9, 1.25].forEach((h, i) => {
      const x = -0.86 + i * 0.25;
      s.fill(x, 0.7 - h, 0.17, h, 0, {
        color: i === 6 ? GOLD : CREAM,
        glow: i === 6 ? 1.1 : 0.5,
      });
    });
    s.line([-0.95, 0.74, 0], [0.95, 0.74, 0], { glow: 0.6 });
    s.path((u) => [-0.85 + u * 1.6, 0.2 - u * u * 0.95, 0.2], 2, {
      color: GREEN,
      flow: true,
      thick: 0.008,
    });
  },

  legacy(s) {
    const c = 0.55;
    for (const a of [-c, c])
      for (const b of [-c, c]) {
        s.line([-c, a, b], [c, a, b], { glow: 0.8 });
        s.line([a, -c, b], [a, c, b], { glow: 0.8 });
        s.line([a, b, -c], [a, b, c], { glow: 0.8 });
      }
    for (let i = 1; i < 4; i++)
      s.line([-c, -c + i * 0.275, c], [i === 2 ? 0 : c, -c + i * 0.275, c], {
        glow: 0.4,
      });
    const crack: Point[] = [
      [0.1, -c, c],
      [0.24, -0.22, c],
      [0.08, 0.02, c],
      [0.3, 0.28, c],
      [0.18, c, c],
    ];
    for (let i = 1; i < crack.length; i++)
      s.line(crack[i - 1], crack[i], { color: EMBER, weight: 2.5 });
  },

  spark(s) {
    s.arc(0, -0.15, 0.42, Math.PI * 0.72, Math.PI * 2.28, { color: GOLD });
    s.line([-0.27, 0.17, 0], [-0.17, 0.42, 0], { color: GOLD });
    s.line([0.27, 0.17, 0], [0.17, 0.42, 0], { color: GOLD });
    for (let i = 0; i < 3; i++)
      s.line([-0.17, 0.46 + i * 0.09, 0], [0.17, 0.46 + i * 0.09, 0], {
        glow: 0.8,
      });
    s.path(
      (u) => [-0.16 + u * 0.32, -0.08 - Math.abs(Math.sin(u * TAU)) * 0.16, 0],
      0.7,
    );
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      s.line(
        [Math.cos(a) * 0.58, -0.15 + Math.sin(a) * 0.58, 0],
        [Math.cos(a) * 0.82, -0.15 + Math.sin(a) * 0.82, 0],
        { color: GOLD, glow: 0.7, flow: true },
      );
    }
  },

  check(s) {
    s.line([-0.5, 0.05, 0], [-0.14, 0.42, 0], {
      color: GREEN,
      thick: 0.08,
      weight: 3,
    });
    s.line([-0.14, 0.42, 0], [0.56, -0.42, 0], {
      color: GREEN,
      thick: 0.08,
      weight: 3,
    });
    s.arc(0, 0, 0.92, 0, TAU, { color: GREEN, glow: 0.4, flow: true });
  },

  question(s) {
    const style = { color: GOLD, thick: 0.065, weight: 3 };
    s.arc(0, -0.3, 0.3, -Math.PI, Math.PI * 0.42, style);
    s.line([0.09, -0.01, 0], [0, 0.24, 0], style);
    s.dot(0, 0.52, 0.075, 0, { color: GOLD, weight: 5 });
    s.arc(0, 0, 0.92, 0, TAU, { color: GOLD, glow: 0.4, flow: true });
  },

  route(s) {
    const at = (u: number): Point => [
      -0.8 + u * 1.6,
      0.62 - u * 1.24 + Math.sin(u * TAU) * 0.2,
      Math.sin(u * Math.PI) * 0.3,
    ];
    s.path(at, 3, { color: GOLD, flow: true, thick: 0.014 });
    [0, 0.5, 1].forEach((u, i) => {
      const [x, y, z] = at(u);
      const color = i === 2 ? GREEN : GOLD;
      s.dot(x, y, 0.07 + i * 0.015, z, { color, weight: 2 });
      s.path(
        (v) => [
          x + Math.cos(v * TAU) * (0.13 + i * 0.03),
          y + Math.sin(v * TAU) * (0.13 + i * 0.03),
          z,
        ],
        0.8,
        { color, glow: 0.7 },
      );
    });
    for (let i = 0; i < 9; i++)
      s.line(
        [-0.9, 0.86 - i * 0.05, -0.9 + i * 0.2],
        [0.9, 0.86 - i * 0.05, -0.9 + i * 0.2],
        { glow: 0.13 },
      );
  },
};

export function buildShape(shape: Shape, count: number) {
  const sketch = new Sketch();
  DRAW[shape](sketch);
  return sketch.build(count, SHAPES.indexOf(shape) + 1);
}

/** Ponto de partida: poeira espalhada, de onde a primeira forma se monta. */
export function buildDust(count: number) {
  const next = random(99);
  const data = new Float32Array(count * FLOATS_PER_POINT);
  for (let i = 0; i < count; i++)
    data.set(
      [next() * 5 - 2.5, next() * 5 - 2.5, next() * 2 - 1, CREAM, 0.2, -1],
      i * FLOATS_PER_POINT,
    );
  return data;
}
