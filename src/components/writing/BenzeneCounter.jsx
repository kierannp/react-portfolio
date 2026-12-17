import React, { useMemo, useState } from "react"

// Interactive figure for the Burnside post: every way to put k substituents
// on the six positions of a benzene ring, grouped into distinct molecules
// under the ring's 12 symmetries (6 rotations + 6 reflections, the group D6).

const N = 6
const SUBSTITUENTS = [
  { label: "H", fill: "#ffffff", text: "#111" },
  { label: "X", fill: "#111111", text: "#fff" },
  { label: "Y", fill: "#c2410c", text: "#fff" },
  { label: "Z", fill: "#2563eb", text: "#fff" },
]

// Each symmetry is a permutation of positions 0..5.
const SYMMETRIES = [
  ...Array.from({ length: N }, (_, r) => ({
    name: r === 0 ? "identity" : `rotate ${r * 60}°`,
    perm: Array.from({ length: N }, (_, i) => (i + r) % N),
  })),
  ...Array.from({ length: N }, (_, r) => ({
    name: `reflection ${r + 1}`,
    perm: Array.from({ length: N }, (_, i) => (r - i + N) % N),
  })),
]

const apply = (ring, perm) => perm.map(j => ring[j])
const key = ring => ring.join("")

function allRings(k) {
  const out = []
  for (let code = 0; code < k ** N; code++) {
    const ring = []
    let c = code
    for (let i = 0; i < N; i++) {
      ring.push(c % k)
      c = Math.floor(c / k)
    }
    out.push(ring)
  }
  return out
}

// Group all k^6 colourings into orbits; the representative is the
// lexicographically smallest member, which also orders the list (by number of
// substituents, then pattern).
function orbits(k) {
  const seen = new Map()
  for (const ring of allRings(k)) {
    const images = SYMMETRIES.map(s => apply(ring, s.perm))
    const rep = images.map(key).sort()[0]
    if (!seen.has(rep)) seen.set(rep, new Set())
    seen.get(rep).add(key(ring))
  }
  return [...seen.entries()]
    .map(([rep, members]) => ({ rep: rep.split("").map(Number), members: [...members] }))
    .sort((a, b) => {
      const subs = r => r.filter(x => x !== 0).length
      return subs(a.rep) - subs(b.rep) || key(a.rep).localeCompare(key(b.rep))
    })
}

const fixedCount = (perm, k) => {
  // Colourings fixed by a permutation = k^(number of cycles).
  const seen = new Array(N).fill(false)
  let cycles = 0
  for (let i = 0; i < N; i++) {
    if (seen[i]) continue
    cycles++
    for (let j = i; !seen[j]; j = perm[j]) seen[j] = true
  }
  return k ** cycles
}

const Ring = ({ ring, size = 64, selected, onClick, title }) => {
  const r = size * 0.3
  const c = size / 2
  const pts = Array.from({ length: N }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return [c + r * Math.cos(a), c + r * Math.sin(a)]
  })
  const dot = size * 0.11
  const body = (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <polygon
        points={pts.map(p => p.join(",")).join(" ")}
        fill="none"
        stroke="#6b7280"
        strokeWidth={Math.max(1.5, size / 26)}
      />
      {pts.map(([x, y], i) => {
        const s = SUBSTITUENTS[ring[i]]
        return (
          <circle key={i} cx={x} cy={y} r={dot} fill={s.fill} stroke="#111" strokeWidth={size / 60} />
        )
      })}
    </svg>
  )
  if (!onClick) return <span title={title}>{body}</span>
  return (
    <button
      type="button"
      className={`bz-ring${selected ? " is-selected" : ""}`}
      onClick={onClick}
      title={title}
      aria-pressed={selected}
    >
      {body}
    </button>
  )
}

export default function BenzeneCounter() {
  const [k, setK] = useState(2)
  const [selected, setSelected] = useState(null)
  const list = useMemo(() => orbits(k), [k])
  const terms = useMemo(() => SYMMETRIES.map(s => fixedCount(s.perm, k)), [k])
  const burnside = terms.reduce((a, b) => a + b, 0) / SYMMETRIES.length
  const sel = selected === null ? null : list[selected]

  const choose = next => {
    setK(next)
    setSelected(null)
  }

  return (
    <figure className="widget bz">
      <div className="bz-controls" role="radiogroup" aria-label="Number of substituent types">
        <span>Each position holds</span>
        {[2, 3, 4].map(n => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={k === n}
            className={k === n ? "is-active" : ""}
            onClick={() => choose(n)}
          >
            {SUBSTITUENTS.slice(0, n).map(s => s.label).join(", ")}
          </button>
        ))}
      </div>

      <div className="bz-stats">
        <div>
          <strong>{(k ** N).toLocaleString()}</strong>
          <span>
            labellings ({k}
            <sup>6</sup>)
          </span>
        </div>
        <div>
          <strong>{list.length.toLocaleString()}</strong>
          <span>distinct molecules (brute force)</span>
        </div>
        <div>
          <strong>{burnside.toLocaleString()}</strong>
          <span>Burnside: ({terms.join(" + ")}) / 12</span>
        </div>
      </div>

      <div className="bz-grid">
        {list.map((o, i) => (
          <Ring
            key={key(o.rep)}
            ring={o.rep}
            size={k === 4 ? 44 : 56}
            selected={selected === i}
            onClick={() => setSelected(selected === i ? null : i)}
            title={`${o.members.length} labelling${o.members.length > 1 ? "s" : ""} of the ring give this molecule`}
          />
        ))}
      </div>

      <div className="bz-orbit" aria-live="polite">
        {sel ? (
          <>
            <p>
              These <strong>{sel.members.length}</strong> labellings are all the same
              molecule: the ring's 12 symmetries move them into one another. 12 /{" "}
              {sel.members.length} = <strong>{12 / sel.members.length}</strong> symmetr
              {12 / sel.members.length === 1 ? "y leaves" : "ies leave"} this pattern
              unchanged.
            </p>
            <div className="bz-orbit-rings">
              {sel.members.map(m => (
                <Ring key={m} ring={m.split("").map(Number)} size={48} />
              ))}
            </div>
          </>
        ) : (
          <p>Click a molecule to see every labelling that collapses onto it.</p>
        )}
      </div>

      <figcaption>
        Substitution patterns on a benzene ring. Positions are the circles; H is white.
      </figcaption>
    </figure>
  )
}
