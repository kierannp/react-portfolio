import React from "react"

// Static figure: benzene drawn with every atom, as a skeletal formula, and as
// the six positions the counting works with. Hydrogens disappear at each step.

const R_RING = 44
const R_H = 76
const angle = i => (Math.PI / 3) * i - Math.PI / 2
const pt = (cx, cy, r, i) => [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))]

// Ring bonds with alternating inner lines (Kekulé structure).
const Ring = ({ cx, cy, shorten = 0 }) => {
  const bonds = []
  for (let i = 0; i < 6; i++) {
    const [x1, y1] = pt(cx, cy, R_RING, i)
    const [x2, y2] = pt(cx, cy, R_RING, (i + 1) % 6)
    const dx = x2 - x1
    const dy = y2 - y1
    const len = Math.hypot(dx, dy)
    const s = shorten / len
    bonds.push(
      <line
        key={`b${i}`}
        x1={x1 + dx * s}
        y1={y1 + dy * s}
        x2={x2 - dx * s}
        y2={y2 - dy * s}
        className="bf-bond"
      />
    )
    if (i % 2 === 0) {
      // inner line of the double bond, pulled toward the centre
      const k = 0.8
      const [a1, b1] = [cx + (x1 - cx) * k, cy + (y1 - cy) * k]
      const [a2, b2] = [cx + (x2 - cx) * k, cy + (y2 - cy) * k]
      const ddx = a2 - a1
      const ddy = b2 - b1
      bonds.push(
        <line
          key={`d${i}`}
          x1={a1 + ddx * 0.18}
          y1={b1 + ddy * 0.18}
          x2={a2 - ddx * 0.18}
          y2={b2 - ddy * 0.18}
          className="bf-bond"
        />
      )
    }
  }
  return <g>{bonds}</g>
}

const AllAtoms = ({ cx, cy }) => (
  <g>
    <Ring cx={cx} cy={cy} shorten={9} />
    {Array.from({ length: 6 }, (_, i) => {
      const [x, y] = pt(cx, cy, R_RING, i)
      const [hx, hy] = pt(cx, cy, R_H, i)
      const [bx1, by1] = pt(cx, cy, R_RING + 9, i)
      const [bx2, by2] = pt(cx, cy, R_H - 9, i)
      return (
        <g key={i}>
          <line x1={bx1} y1={by1} x2={bx2} y2={by2} className="bf-bond bf-h" />
          <circle cx={x} cy={y} r="10" className="bf-atom-bg" />
          <text x={x} y={y + 5} textAnchor="middle" className="bf-atom">
            C
          </text>
          <text x={hx} y={hy + 5} textAnchor="middle" className="bf-atom bf-h-label">
            H
          </text>
        </g>
      )
    })}
  </g>
)

const Positions = ({ cx, cy }) => (
  <g>
    <polygon
      points={Array.from({ length: 6 }, (_, i) => pt(cx, cy, R_RING, i).join(",")).join(" ")}
      className="bf-frame"
    />
    {Array.from({ length: 6 }, (_, i) => {
      const [x, y] = pt(cx, cy, R_RING, i)
      return <circle key={i} cx={x} cy={y} r="9" className="bf-pos" />
    })}
  </g>
)

const Arrow = ({ x, y }) => (
  <g className="bf-arrow">
    <line x1={x - 22} y1={y} x2={x + 18} y2={y} />
    <polyline points={`${x + 10},${y - 7} ${x + 19},${y} ${x + 10},${y + 7}`} />
  </g>
)

export default function BenzeneForms() {
  const cy = 100
  const cols = [120, 360, 600]
  return (
    <figure className="widget benzene-forms">
      <div className="space-map-scroll">
        <svg viewBox="0 0 720 220" role="img" aria-labelledby="bf-title bf-desc">
          <title id="bf-title">Three ways to draw benzene</title>
          <desc id="bf-desc">
            Left: benzene with all six carbons and six hydrogens drawn. Middle: the skeletal
            formula, a hexagon with alternating double bonds and no atoms written; the hydrogens
            are implied. Right: the six ring positions as circles, each holding either a
            hydrogen or a substituent.
          </desc>
          <AllAtoms cx={cols[0]} cy={cy} />
          <Arrow x={240} y={cy} />
          <Ring cx={cols[1]} cy={cy} />
          <Arrow x={480} y={cy} />
          <Positions cx={cols[2]} cy={cy} />

          <text x={cols[0]} y={200} textAnchor="middle" className="bf-label">
            Every atom: C₆H₆
          </text>
          <text x={cols[1]} y={200} textAnchor="middle" className="bf-label">
            Skeletal formula: H implied
          </text>
          <text x={cols[2]} y={200} textAnchor="middle" className="bf-label">
            Six positions: H or X
          </text>
        </svg>
      </div>
      <figcaption>
        Benzene three ways. Each drawing drops information the next step doesn't need:
        hydrogens fill whatever valence is left, so only the positions that could carry
        something else are counted.
      </figcaption>
    </figure>
  )
}
