import React from "react"
import katex from "katex"

// Static figure (rendered at build time, no client JS): three symmetries,
// each shown as a motion of the plane (Cartesian) and as a permutation of a
// graph's vertices, with its cycles and cycle-index term.

const tex = s => ({ __html: katex.renderToString(s, { throwOnError: true, displayMode: true }) })

const W = 260
const H = 220
const CX = W / 2
const CY = H / 2
const U = 52 // pixels per Cartesian unit
const toPx = ([x, y]) => [CX + x * U, CY - y * U]

const rotate = ([x, y], deg) => {
  const t = (deg * Math.PI) / 180
  return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]
}

const SQUARE = { 1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1] }
const SQUARE_EDGES = [[1, 2], [2, 3], [3, 4], [4, 1]]
// A star drawn lopsided on purpose: no rigid motion maps this drawing to itself.
const STAR = { 1: [0, 0], 2: [1.5, 0], 3: [-0.3, 0.8], 4: [-1.1, -0.9] }
const STAR_EDGES = [[1, 2], [1, 3], [1, 4]]

const Markers = ({ id }) => (
  <defs>
    <marker id={`${id}-ah`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" className="cyc-ah" />
    </marker>
  </defs>
)

// Curved arrow from p to q, bowed away from `centre` so it clears the shape.
const Curve = ({ p, q, id, bend = 0.35, centre = [CX, CY], both = false, gap = 13 }) => {
  const [x1, y1] = p
  const [x2, y2] = q
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  let nx = -(y2 - y1)
  let ny = x2 - x1
  const len = Math.hypot(nx, ny) || 1
  nx /= len
  ny /= len
  if ((mx - centre[0]) * nx + (my - centre[1]) * ny < 0) {
    nx = -nx
    ny = -ny
  }
  const d = Math.hypot(x2 - x1, y2 - y1)
  const c = [mx + nx * d * bend, my + ny * d * bend]
  // pull the ends back so arrowheads don't sit under the vertex circles
  const pull = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [a[0] + ((b[0] - a[0]) * gap) / l, a[1] + ((b[1] - a[1]) * gap) / l]
  }
  const s = pull(p, c)
  const e = pull(q, c)
  return (
    <path
      d={`M${s[0]},${s[1]} Q${c[0]},${c[1]} ${e[0]},${e[1]}`}
      className="cyc-move"
      markerEnd={`url(#${id}-ah)`}
      markerStart={both ? `url(#${id}-ah)` : undefined}
    />
  )
}

const Axes = () => (
  <g className="cyc-axes">
    <line x1={CX - 1.8 * U} y1={CY} x2={CX + 1.8 * U} y2={CY} />
    <line x1={CX} y1={CY + 1.8 * U} x2={CX} y2={CY - 1.8 * U} />
    {[-1, 1].map(t => (
      <g key={t}>
        <line x1={CX + t * U} y1={CY - 3} x2={CX + t * U} y2={CY + 3} />
        <line x1={CX - 3} y1={CY - t * U} x2={CX + 3} y2={CY - t * U} />
      </g>
    ))}
    <text x={CX + 1.8 * U - 2} y={CY - 6} textAnchor="end">x</text>
    <text x={CX + 6} y={CY - 1.8 * U + 10}>y</text>
  </g>
)

const Shape = ({ pts, edges, px, labelOffset = 0, coords = false }) => (
  <g>
    {edges.map(([a, b]) => {
      const [x1, y1] = px(pts[a])
      const [x2, y2] = px(pts[b])
      return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} className="cyc-edge" />
    })}
    {Object.entries(pts).map(([k, p]) => {
      const [x, y] = px(p)
      return (
        <g key={k}>
          <circle cx={x} cy={y} r="10" className="cyc-vertex" />
          <text x={x} y={y + 4} textAnchor="middle" className="cyc-vlabel">
            {k}
          </text>
          {coords && (
            <text
              x={x + (p[0] >= 0 ? 14 : -14)}
              y={y + (p[1] >= 0 ? -10 : 18) + labelOffset}
              textAnchor={p[0] >= 0 ? "start" : "end"}
              className="cyc-coord"
            >
              ({p[0]}, {p[1]})
            </text>
          )}
        </g>
      )
    })}
  </g>
)

// Graph panels use their own layout (no axes): the drawing is incidental.
const graphPx = scale => ([x, y]) => [CX + x * scale, CY - y * scale]

const Fixed = ({ at }) => <circle cx={at[0]} cy={at[1]} r="16" className="cyc-fixed" />

const ROWS = [
  {
    title: "Rotate a square by 90°",
    cart: {
      formula: String.raw`(x,\,y) \mapsto (-y,\,x), \qquad R = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}`,
      note: "Each corner moves to the next; the square lands on itself.",
      draw: id => (
        <>
          <Axes />
          <Shape pts={SQUARE} edges={SQUARE_EDGES} px={toPx} coords />
          {[[1, 2], [2, 3], [3, 4], [4, 1]].map(([a, b]) => (
            <Curve key={a} id={id} p={toPx(SQUARE[a])} q={toPx(SQUARE[b])} bend={0.28} />
          ))}
        </>
      ),
    },
    graph: {
      formula: String.raw`\sigma = (1\;2\;3\;4)`,
      term: String.raw`\text{one cycle of length 4} \;\Rightarrow\; x_4`,
      draw: id => {
        const px = graphPx(58)
        return (
          <>
            <Shape pts={SQUARE} edges={SQUARE_EDGES} px={px} />
            {[[1, 2], [2, 3], [3, 4], [4, 1]].map(([a, b]) => (
              <Curve key={a} id={id} p={px(SQUARE[a])} q={px(SQUARE[b])} bend={0.3} />
            ))}
          </>
        )
      },
    },
  },
  {
    title: "Reflect the square in its diagonal",
    cart: {
      formula: String.raw`(x,\,y) \mapsto (y,\,x), \qquad M = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}`,
      note: "Corners on the mirror line stay put; the other two swap.",
      draw: id => (
        <>
          <Axes />
          <line x1={CX - 1.7 * U} y1={CY + 1.7 * U} x2={CX + 1.7 * U} y2={CY - 1.7 * U} className="cyc-mirror" />
          <text x={CX + 1.2 * U} y={CY - 1.75 * U + 4} textAnchor="end" className="cyc-coord cyc-mirror-label">
            y = x
          </text>
          <Shape pts={SQUARE} edges={SQUARE_EDGES} px={toPx} />
          <Curve id={id} p={toPx(SQUARE[2])} q={toPx(SQUARE[4])} bend={0.12} both centre={toPx([1, 1])} />
          <Fixed at={toPx(SQUARE[1])} />
          <Fixed at={toPx(SQUARE[3])} />
        </>
      ),
    },
    graph: {
      formula: String.raw`\sigma = (1)\,(3)\,(2\;4)`,
      term: String.raw`\text{two fixed, one swap} \;\Rightarrow\; x_1^2\, x_2`,
      draw: id => {
        const px = graphPx(58)
        return (
          <>
            <Shape pts={SQUARE} edges={SQUARE_EDGES} px={px} />
            <Curve id={id} p={px(SQUARE[2])} q={px(SQUARE[4])} bend={0.12} both centre={px([1, 1])} />
            <Fixed at={px(SQUARE[1])} />
            <Fixed at={px(SQUARE[3])} />
          </>
        )
      },
    },
  },
  {
    title: "A symmetry the drawing doesn't show",
    cart: {
      formula: String.raw`R_{120^\circ} = \frac{1}{2}\begin{pmatrix} -1 & -\sqrt{3} \\ \sqrt{3} & -1 \end{pmatrix}`,
      note: "Rotating this drawing by 120° about vertex 1 sends the leaves to the dashed spots, off the drawing. In the plane, it has no symmetry.",
      draw: id => (
        <>
          <Axes />
          <Shape pts={STAR} edges={STAR_EDGES} px={toPx} />
          <Fixed at={toPx(STAR[1])} />
          {[2, 3, 4].map(k => {
            const g = toPx(rotate(STAR[k], 120))
            return (
              <g key={k}>
                <circle cx={g[0]} cy={g[1]} r="10" className="cyc-ghost" />
                <Curve id={id} p={toPx(STAR[k])} q={g} bend={0.25} centre={toPx([0, 0])} gap={12} />
              </g>
            )
          })}
        </>
      ),
    },
    graph: {
      formula: String.raw`\sigma = (1)\,(2\;3\;4)`,
      term: String.raw`\text{one fixed, one 3-cycle} \;\Rightarrow\; x_1\, x_3`,
      note: "Same drawing, but only the edges matter: σ sends the edges {1,2}, {1,3}, {1,4} to {1,3}, {1,4}, {1,2}, so it is a symmetry of the graph.",
      draw: id => {
        const px = graphPx(58)
        return (
          <>
            <Shape pts={STAR} edges={STAR_EDGES} px={px} />
            {[[2, 3], [3, 4], [4, 2]].map(([a, b]) => (
              <Curve key={a} id={id} p={px(STAR[a])} q={px(STAR[b])} bend={0.25} centre={px([0, 0])} />
            ))}
            <Fixed at={px(STAR[1])} />
          </>
        )
      },
    },
  },
]

const Panel = ({ id, kind, label, title, draw, formula, extra, note }) => (
  <div className={`cyc-panel cyc-${kind}`}>
    <span className="cyc-kind">{label}</span>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}, ${label.toLowerCase()}${note ? ": " + note : ""}`}>
      <Markers id={id} />
      {draw(id)}
    </svg>
    <p className="cyc-formula" dangerouslySetInnerHTML={tex(formula)} />
    {extra && <p className="cyc-formula" dangerouslySetInnerHTML={tex(extra)} />}
    {note && <p className="cyc-note">{note}</p>}
  </div>
)

export default function CycleExamples() {
  return (
    <figure className="widget cyc">
      {ROWS.map((row, i) => (
        <section className="cyc-row" key={row.title}>
          <h4>{row.title}</h4>
          <div className="cyc-pair">
            <Panel id={`cyc${i}c`} kind="cart" label="Cartesian space" title={row.title} draw={row.cart.draw} formula={row.cart.formula} note={row.cart.note} />
            <Panel
              id={`cyc${i}g`}
              kind="graph"
              label="Graph"
              title={row.title}
              draw={row.graph.draw}
              formula={row.graph.formula}
              extra={row.graph.term}
              note={row.graph.note}
            />
          </div>
        </section>
      ))}
      <figcaption>
        The same symmetry as a motion of the plane and as a permutation of vertices.
        Arrows show where each vertex goes; circled vertices stay put. Each cycle of
        length i contributes a factor x<sub>i</sub> to the cycle index.
      </figcaption>
    </figure>
  )
}
