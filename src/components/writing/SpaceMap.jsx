import React from "react"

// Static figure: which way to produce candidates, by size of the design space
// (x, log scale) and how much training data exists (y). Boundaries are
// deliberately rough; the caption says so.

const L = 90
const R = 740
const T = 20
const B = 320
const MID = 170
const MAX_EXP = 60
const x = exp => L + ((R - L) * exp) / MAX_EXP
const ENUM_LIMIT = x(Math.log10(1.66e11)) // GDB-17, the edge of full enumeration

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹"
const pow10 = n => "10" + String(n).split("").map(d => SUP[d]).join("")

const LANDMARKS = [
  // [exponent, label, label row y]; rows are staggered so leaders don't cross labels
  [Math.log10(13), "benzene ring, H or X: 13", 398],
  [Math.log10(1.2e8), "PubChem: ~10⁸ known compounds", 380],
  [Math.log10(1.66e11), "GDB-17: 1.7 × 10¹¹, enumerated in full", 362],
]

const Region = ({ x0, y0, x1, y1, fill, title, lines }) => {
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2 - (lines.length * 16) / 2
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={fill} />
      <text x={cx} y={cy} textAnchor="middle" className="sm-title">
        {title.map((t, i) => (
          <tspan key={i} x={cx} dy={i === 0 ? 0 : 18}>
            {t}
          </tspan>
        ))}
      </text>
      <text x={cx} y={cy + title.length * 18 + 4} textAnchor="middle" className="sm-note">
        {lines.map((t, i) => (
          <tspan key={i} x={cx} dy={i === 0 ? 0 : 16}>
            {t}
          </tspan>
        ))}
      </text>
    </g>
  )
}

export default function SpaceMap() {
  return (
    <figure className="widget space-map">
      <p className="space-map-hint">Scroll sideways to see the whole chart.</p>
      <div className="space-map-scroll">
        <svg
          viewBox="0 0 760 440"
          role="img"
          aria-labelledby="space-map-title space-map-desc"
        >
          <title id="space-map-title">Where each way of generating candidates fits</title>
          <desc id="space-map-desc">
            Small design spaces, up to about 10 to the 11 molecules, can be enumerated in full
            regardless of data. Larger spaces with plenty of training data suit generative
            models. Larger spaces with little data call for sampling a space defined by
            building blocks and rules, or enumerating a constrained part of it.
          </desc>

          <Region
            x0={L}
            y0={T}
            x1={ENUM_LIMIT}
            y1={B}
            fill="rgba(17,17,17,0.07)"
            title={["Enumerate", "everything"]}
            lines={["complete and", "duplicate-free;", "needs no data"]}
          />
          <Region
            x0={ENUM_LIMIT}
            y0={T}
            x1={R}
            y1={MID}
            fill="rgba(37,99,235,0.09)"
            title={["Generative model"]}
            lines={[
              "learns a prior from a large training set;",
              "samples stay near the data it has seen",
            ]}
          />
          <Region
            x0={ENUM_LIMIT}
            y0={MID}
            x1={R}
            y1={B}
            fill="rgba(194,65,12,0.09)"
            title={["Sample a rule-defined space"]}
            lines={[
              "building blocks + attachment rules, no training data;",
              "or enumerate a constrained part of it",
            ]}
          />

          {/* region boundaries */}
          <line x1={ENUM_LIMIT} y1={T} x2={ENUM_LIMIT} y2={B} className="sm-edge" />
          <line x1={ENUM_LIMIT} y1={MID} x2={R} y2={MID} className="sm-edge" />

          {/* axes */}
          <line x1={L} y1={B} x2={R} y2={B} className="sm-axis" />
          <line x1={L} y1={T} x2={L} y2={B} className="sm-axis" />
          {Array.from({ length: MAX_EXP / 10 + 1 }, (_, i) => i * 10).map(e => (
            <g key={e}>
              <line x1={x(e)} y1={B} x2={x(e)} y2={B + 5} className="sm-axis" />
              <text x={x(e)} y={B + 20} textAnchor="middle" className="sm-tick">
                {pow10(e)}
              </text>
            </g>
          ))}
          <text x={L - 8} y={T + 12} textAnchor="end" className="sm-tick">
            lots
          </text>
          <text x={L - 8} y={B - 4} textAnchor="end" className="sm-tick">
            little
          </text>
          <text
            transform={`translate(34 ${(T + B) / 2}) rotate(-90)`}
            textAnchor="middle"
            className="sm-label"
          >
            Training data available
          </text>

          {/* landmarks */}
          {LANDMARKS.map(([e, label, y]) => (
            <g key={label}>
              <line x1={x(e)} y1={B} x2={x(e)} y2={y - 11} className="sm-leader" />
              <circle cx={x(e)} cy={B} r="3.5" className="sm-dot" />
              <text x={x(e) + 5} y={y} className="sm-mark">
                {label}
              </text>
            </g>
          ))}
          <circle cx={R} cy={B} r="3.5" className="sm-dot" />
          <line x1={R} y1={B} x2={R} y2={369} className="sm-leader" />
          <text x={R} y={380} textAnchor="end" className="sm-mark">
            drug-like space: ~10⁶⁰ (a common estimate)
          </text>

          <text x={(L + R) / 2} y={432} textAnchor="middle" className="sm-label">
            Size of the design space (possible molecules, log scale)
          </text>
        </svg>
      </div>
      <figcaption>
        Where each way of producing candidates fits. The boundaries are rough: they
        move with compute, storage and how strict the chemistry rules are.
      </figcaption>
    </figure>
  )
}
