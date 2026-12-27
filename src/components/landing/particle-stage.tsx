"use client";

import { useEffect, useRef } from "react";
import {
  buildDust,
  buildShape,
  FLOATS_PER_POINT,
  random,
  SHAPES,
  type Shape,
} from "@/lib/particle-shapes";

const VERTEX = `#version 300 es
precision highp float;
in vec3 aPos; in vec3 aInfo; in vec3 bPos; in vec3 bInfo; in vec4 aRnd;
uniform vec2 uRes, uTilt, uPointer;
uniform vec4 uA, uB;
uniform vec3 uPulse, uColor[4];
uniform float uTime, uMorph, uScroll, uPixel, uHover;
out vec3 vColor; out float vAlpha;

vec3 place(vec3 p, vec4 anchor) {
  float c = cos(anchor.w), s = sin(anchor.w);
  p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
  c = cos(uTilt.y); s = sin(uTilt.y);
  p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
  float depth = 3.4 / (3.4 - p.z);
  return vec3(anchor.xy + p.xy * depth * anchor.z, depth);
}

void main() {
  vec3 pos; vec3 info; float size = 1.;
  if (aRnd.w > .94) {
    pos = vec3(fract(aRnd.x + uTime * .004 * (aRnd.z - .5)),
               fract(aRnd.y - uScroll * (.08 + .3 * aRnd.z)), .8 + aRnd.z * .5);
    pos.xy *= uRes;
    info = vec3(aRnd.z > .8 ? 1. : 0., .16 + .4 * aRnd.z * (.6 + .4 * sin(uTime * .8 + aRnd.x * 40.)), -1.);
  } else {
    float m = smoothstep(0., 1., clamp((uMorph - aRnd.x * .45) / .55, 0., 1.));
    float air = sin(m * 3.14159);
    pos = mix(place(aPos, uA), place(bPos, uB), m);
    float turn = aRnd.y * 6.2832 + m * 2.4;
    pos.xy += vec2(cos(turn), sin(turn)) * air * aRnd.z * uB.z * .55;
    pos.xy += vec2(sin(uTime * .9 + aRnd.x * 30.), cos(uTime * .8 + aRnd.y * 30.)) * 1.3;
    info = m > .5 ? bInfo : aInfo;
    size += air * .5;
  }
  float light = info.y;
  if (info.z >= 0.) light *= .3 + 2.4 * exp(-6. * fract(uTime * .2 - info.z));
  light *= .35 + .65 * smoothstep(.72, 1.25, pos.z);

  vec2 away = pos.xy - uPointer;
  float near = exp(-dot(away, away) / 9000.) * uHover;
  pos.xy += normalize(away + .001) * near * 30.;
  light += near * .35;

  away = pos.xy - uPulse.xy;
  float wave = (length(away) - uPulse.z * 720.) / 70.;
  float hit = exp(-wave * wave - uPulse.z * 2.2);
  pos.xy += normalize(away + .001) * hit * 34.;
  light += hit * .8;

  vColor = uColor[int(info.x + .5)];
  vAlpha = light * .62;
  gl_Position = vec4(pos.xy / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = (1.5 + aRnd.z * 1.5) * size * pos.z * uPixel;
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColor; in float vAlpha; out vec4 color;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  color = vec4(vColor, 1.) * vAlpha * smoothstep(1., .25, d);
}`;

/** Creme, ouro, verde e brasa, na ordem usada em `particle-shapes`. */
const COLORS = [
  0.93, 0.9, 0.82, 0.92, 0.7, 0.35, 0.44, 0.86, 0.64, 0.95, 0.47, 0.33,
];
const MORPH_SECONDS = 1.5;
const SPINNING: readonly Shape[] = ["globe", "legacy"];

function isShape(value: string | undefined): value is Shape {
  return (SHAPES as readonly (string | undefined)[]).includes(value);
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error("Particle stage:", gl.getProgramInfoLog(program));
  return null;
}

/** Liga a nuvem ao canvas e devolve a limpeza. */
function start(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  const program = gl && createProgram(gl);
  if (!gl || !program) return () => {};

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const total = window.innerWidth < 800 ? 13000 : 30000;
  let count = total;

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    res: uniform("uRes"),
    tilt: uniform("uTilt"),
    pointer: uniform("uPointer"),
    a: uniform("uA"),
    b: uniform("uB"),
    pulse: uniform("uPulse"),
    color: uniform("uColor"),
    time: uniform("uTime"),
    morph: uniform("uMorph"),
    scroll: uniform("uScroll"),
    pixel: uniform("uPixel"),
    hover: uniform("uHover"),
  };

  const shapeBuffers = [gl.createBuffer(), gl.createBuffer()];
  const upload = (slot: number, data: Float32Array) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, shapeBuffers[slot]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  };
  const next = random(7);
  const randomBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, randomBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    Float32Array.from({ length: total * 4 }, next),
    gl.STATIC_DRAW,
  );

  // Dois arranjos: ao fim de cada passagem, origem e destino trocam de papel.
  const layouts = [0, 1].map((from) => {
    const layout = gl.createVertexArray();
    gl.bindVertexArray(layout);
    const bind = (name: string, size: number, stride: number, at: number) => {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, at);
    };
    const stride = FLOATS_PER_POINT * 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, shapeBuffers[from]);
    bind("aPos", 3, stride, 0);
    bind("aInfo", 3, stride, 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, shapeBuffers[1 - from]);
    bind("bPos", 3, stride, 0);
    bind("bInfo", 3, stride, 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, randomBuffer);
    bind("aRnd", 4, 16, 0);
    return layout;
  });

  const cache = new Map<Shape, Float32Array>();
  const shapeData = (shape: Shape) => {
    let data = cache.get(shape);
    if (!data) cache.set(shape, (data = buildShape(shape, total)));
    return data;
  };

  const anchors = [...document.querySelectorAll<HTMLElement>("[data-stage]")];
  type Target = { el: HTMLElement; shape: Shape };
  let from: Target | null = null;
  let to: Target | null = null;
  let slot = 0;
  let morph = 1;

  /** O espaço reservado mais perto do centro da tela, com folga para não oscilar. */
  const choose = (): Target | null => {
    let best: HTMLElement | null = null;
    let bestDistance = Infinity;
    for (const el of anchors) {
      const box = el.getBoundingClientRect();
      if (!box.width) continue;
      const distance =
        Math.abs(box.top + box.height / 2 - innerHeight / 2) -
        (el === to?.el ? 90 : 0);
      if (distance < bestDistance) [best, bestDistance] = [el, distance];
    }
    const shape = best?.dataset.shape;
    return best && isShape(shape) ? { el: best, shape } : null;
  };

  const place = (target: Target | null, time: number) => {
    if (!target) return [innerWidth / 2, innerHeight / 2, innerWidth / 3, 0];
    const box = target.el.getBoundingClientRect();
    const spin = SPINNING.includes(target.shape)
      ? time * 0.16
      : Math.sin(time * 0.35) * 0.32;
    return [
      box.left + box.width / 2,
      box.top + box.height / 2,
      Math.min(box.width, box.height) * 0.47,
      (still ? 0.35 : spin) + tilt[0],
    ];
  };

  const pointer = { x: -999, y: -999, on: 0, goal: 0 };
  const tilt = [0, -0.12];
  const pulse = { x: 0, y: 0, at: -99 };
  let width = 0;
  let height = 0;
  let pixel = 1;
  const resize = () => {
    width = innerWidth;
    height = innerHeight;
    pixel = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = width * pixel;
    canvas.height = height * pixel;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const onMove = (event: PointerEvent) => {
    if (still || event.pointerType === "touch") return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.goal = 1;
  };
  const onLeave = () => (pointer.goal = 0);
  const onDown = (event: PointerEvent) => {
    pulse.x = event.clientX;
    pulse.y = event.clientY;
    pulse.at = clock;
  };

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.uniform3fv(u.color, COLORS);
  upload(0, buildDust(total));
  upload(1, buildDust(total));

  let clock = 0;
  let last = 0;
  let frame = 0;
  let slow = 0;

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    clock += delta;

    // Aparelho lento por muito tempo: menos pontos, em vez de rolagem travada.
    slow = Math.max(0, slow + (delta > 0.028 ? 1 : -1));
    if (slow > 50 && count > 5000) {
      count = Math.round(count * 0.65);
      slow = 0;
    }

    const wanted = choose();
    const changed = wanted?.el !== to?.el || wanted?.shape !== to?.shape;
    if (morph < 1) {
      morph = Math.min(
        1,
        morph + (delta / MORPH_SECONDS) * (changed ? 2.4 : 1),
      );
    } else if (wanted && changed) {
      if (to) {
        from = to;
        slot = 1 - slot;
      } else {
        from = null;
      }
      to = wanted;
      upload(1 - slot, shapeData(wanted.shape));
      morph = still ? 1 : 0;
    }

    pointer.on += (pointer.goal - pointer.on) * 0.08;
    tilt[0] += ((pointer.x / width - 0.5) * 0.5 * pointer.on - tilt[0]) * 0.05;
    tilt[1] +=
      (-0.12 - (pointer.y / height - 0.5) * 0.4 * pointer.on - tilt[1]) * 0.05;

    const time = still ? 3 : clock;
    gl.uniform2f(u.res, width, height);
    gl.uniform2f(u.tilt, tilt[0], tilt[1]);
    gl.uniform2f(u.pointer, pointer.x, pointer.y);
    gl.uniform4fv(u.a, place(from, time));
    gl.uniform4fv(u.b, place(to, time));
    gl.uniform3f(u.pulse, pulse.x, pulse.y, still ? 99 : clock - pulse.at);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.morph, morph);
    gl.uniform1f(u.scroll, scrollY / height);
    gl.uniform1f(u.pixel, pixel);
    gl.uniform1f(u.hover, still ? 0 : pointer.on);
    gl.bindVertexArray(layouts[slot]);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  const onLost = () => cancelAnimationFrame(frame);
  resize();
  addEventListener("resize", resize);
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("webglcontextlost", onLost);
  frame = requestAnimationFrame((now) => {
    last = now;
    draw(now);
  });

  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("webglcontextlost", onLost);
    shapeBuffers.forEach((buffer) => gl.deleteBuffer(buffer));
    layouts.forEach((layout) => gl.deleteVertexArray(layout));
    gl.deleteBuffer(randomBuffer);
    gl.deleteProgram(program);
  };
}

/**
 * Nuvem única que atravessa a página. Ela ocupa o `[data-stage]` mais perto do
 * centro da tela e assume a forma escrita em `data-shape`. Sem WebGL2 fica
 * só o fundo; nenhum conteúdo depende dela.
 */
export function ParticleStage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => (ref.current ? start(ref.current) : undefined), []);

  return <canvas className="stage-canvas" ref={ref} aria-hidden="true" />;
}
