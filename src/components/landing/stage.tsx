import type { Shape } from "@/lib/particle-shapes";

/** Espaço reservado onde a nuvem de pontos se monta. */
export function Stage({
  shape,
  className = "",
}: {
  shape: Shape;
  className?: string;
}) {
  return (
    <div
      className={`stage ${className}`}
      data-stage
      data-shape={shape}
      aria-hidden="true"
    />
  );
}
