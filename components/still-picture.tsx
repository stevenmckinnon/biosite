import { BOARD, type Block, EDGE, type SceneName, scenes } from "@/lib/scenes";
import { silhouettes } from "@/lib/silhouettes";

function StillBlock({ shape, x, y, width, height, color, turn }: Block) {
  const w = (width - EDGE) / 2;
  const h = (height - EDGE) / 2;
  const common = {
    fill: color,
    stroke: color,
    transform: `translate(${x} ${y})${turn ? ` rotate(${((turn * 180) / Math.PI).toFixed(1)})` : ""}`,
  };
  switch (shape) {
    case "ball":
      return <ellipse rx={w} ry={h} {...common} />;
    case "block":
      return <rect x={-w} y={-h} width={w * 2} height={h * 2} {...common} />;
    case "wedge":
      return <path d={`M0 ${-h}L${w} ${h}H${-w}z`} {...common} />;
    case "dome":
      return (
        <path d={`M${-w} ${h}A${w} ${h * 2} 0 0 1 ${w} ${h}z`} {...common} />
      );
    default: {
      const corners = silhouettes[shape].map(
        ([cx, cy]) => `${(cx * w).toFixed(1)} ${(cy * h).toFixed(1)}`,
      );
      return <path d={`M${corners.join("L")}z`} {...common} />;
    }
  }
}

/** The picture without motion: for reduced motion, very large text and no script. */
export function StillPicture({ scene }: { scene: SceneName }) {
  return (
    <svg
      className="still"
      viewBox={`0 0 ${BOARD} ${BOARD}`}
      strokeWidth={EDGE}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {scenes[scene].map((block, i) => (
        <StillBlock key={i} {...block} />
      ))}
    </svg>
  );
}
