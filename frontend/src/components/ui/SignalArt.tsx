export type SignalVariant = "spectrum" | "waveform" | "lattice";

const WIDTH = 400;
const HEIGHT = 300;

// Seeded so the generated artwork is identical on every build.
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

function Spectrum() {
  const random = seeded(7);
  const peaks = [
    { at: 92, height: 120, width: 9 },
    { at: 198, height: 168, width: 7 },
    { at: 301, height: 96, width: 11 },
  ];
  const points: [number, number][] = [];
  for (let x = 0; x <= WIDTH; x += 4) {
    let level = 18 + random() * 20;
    for (const peak of peaks) level += peak.height * Math.exp(-(((x - peak.at) / peak.width) ** 2));
    points.push([x, HEIGHT - 34 - level]);
  }
  const line = points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${round(y)}`).join(" ");
  return (
    <>
      <g className="signal__grid">
        {[1, 2, 3, 4].map((row) => (
          <line key={row} x1="0" x2={WIDTH} y1={row * 60} y2={row * 60} />
        ))}
        {[1, 2, 3, 4, 5, 6, 7].map((col) => (
          <line key={col} y1="0" y2={HEIGHT} x1={col * 50} x2={col * 50} />
        ))}
      </g>
      <path className="signal__fill" d={`${line} L${WIDTH} ${HEIGHT} L0 ${HEIGHT} Z`} />
      <path className="signal__trace" d={line} />
      <line className="signal__marker" x1="198" x2="198" y1="0" y2={HEIGHT} />
    </>
  );
}

function Waveform() {
  const points: string[] = [];
  for (let x = 0; x <= WIDTH; x += 2) {
    const envelope = 0.35 + 0.65 * Math.abs(Math.sin(x / 61));
    const y = HEIGHT / 2 + Math.sin(x / 5.2) * 78 * envelope;
    points.push(`${x === 0 ? "M" : "L"}${x} ${round(y)}`);
  }
  return (
    <>
      <g className="signal__grid">
        <line x1="0" x2={WIDTH} y1={HEIGHT / 2} y2={HEIGHT / 2} />
        {[1, 2, 3, 4, 5, 6, 7].map((col) => (
          <line key={col} y1="0" y2={HEIGHT} x1={col * 50} x2={col * 50} />
        ))}
      </g>
      <path className="signal__trace" d={points.join(" ")} />
    </>
  );
}

function Lattice() {
  const columns = 7;
  const rows = 5;
  const nodes: [number, number][] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      nodes.push([40 + col * 53, 40 + row * 55]);
    }
  }
  const route = [0, 1, 8, 9, 16, 23, 24, 31, 32, 33];
  return (
    <>
      <g className="signal__grid">
        {nodes.map(([x, y], index) => {
          const right = index % columns < columns - 1 ? nodes[index + 1] : null;
          const down = index + columns < nodes.length ? nodes[index + columns] : null;
          return (
            <g key={index}>
              {right ? <line x1={x} y1={y} x2={right[0]} y2={right[1]} /> : null}
              {down ? <line x1={x} y1={y} x2={down[0]} y2={down[1]} /> : null}
            </g>
          );
        })}
      </g>
      <path
        className="signal__trace"
        d={route.map((node, index) => `${index === 0 ? "M" : "L"}${nodes[node][0]} ${nodes[node][1]}`).join(" ")}
      />
      {nodes.map(([x, y], index) => (
        <circle key={index} className={route.includes(index) ? "signal__node signal__node--on" : "signal__node"} cx={x} cy={y} r={route.includes(index) ? 4 : 2.5} />
      ))}
    </>
  );
}

export default function SignalArt({ variant = "spectrum" }: { variant?: SignalVariant }) {
  return (
    <svg
      className="signal"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio={variant === "lattice" ? "xMidYMid slice" : "none"}
      focusable="false"
      aria-hidden
    >
      {variant === "spectrum" ? <Spectrum /> : variant === "waveform" ? <Waveform /> : <Lattice />}
    </svg>
  );
}
