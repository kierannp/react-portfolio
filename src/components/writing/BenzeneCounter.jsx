import React, { useMemo, useState } from "react"

// Interactive figure for the Pólya post: every way to put k substituents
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
export const SYMMETRIES = [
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
export const key = ring => ring.join("")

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
export function orbits(k) {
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

// Lengths of the cycles a symmetry splits the six positions into.
const cycleLengths = perm => {
  const seen = new Array(N).fill(false)
  const out = []
  for (let i = 0; i < N; i++) {
    if (seen[i]) continue
    let len = 0
    for (let j = i; !seen[j]; j = perm[j]) {
      seen[j] = true
      len++
    }
    out.push(len)
  }
  return out
}

// Cycle index with every x_i = k: colourings a symmetry leaves unchanged = k^(cycles).
const fixedCount = (perm, k) => k ** cycleLengths(perm).length

// Pólya: substitute x_i -> 1 + (k - 1) s^i into the cycle index, i.e. H gets
// weight 1 and every non-H substituent weight s. The coefficient of s^j is the
// number of distinct molecules with j substituted positions.
function polyaBySubstitution(k) {
  const total = new Array(N + 1).fill(0)
  for (const { perm } of SYMMETRIES) {
    let poly = [1]
    for (const len of cycleLengths(perm)) {
      const next = new Array(poly.length + len).fill(0)
      poly.forEach((c, d) => {
        next[d] += c // the whole cycle is H
        next[d + len] += c * (k - 1) // the whole cycle is one of the k-1 substituents
      })
      poly = next
    }
    poly.forEach((c, d) => (total[d] += c))
  }
  return total.map(c => c / SYMMETRIES.length)
}

const substituted = ring => ring.filter(v => v !== 0).length

export const Ring = ({ ring, size = 64, selected, onClick, title }) => {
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
  const [selected, setSelected] = useState(null) // key of the chosen molecule
  const [only, setOnly] = useState(null) // show only molecules with this many substituents
  const list = useMemo(() => orbits(k), [k])
  const terms = useMemo(() => SYMMETRIES.map(s => fixedCount(s.perm, k)), [k])
  const polyaTotal = terms.reduce((a, b) => a + b, 0) / SYMMETRIES.length
  const polya = useMemo(() => polyaBySubstitution(k), [k])
  const brute = useMemo(() => {
    const c = new Array(N + 1).fill(0)
    list.forEach(o => c[substituted(o.rep)]++)
    return c
  }, [list])
  const shown = only === null ? list : list.filter(o => substituted(o.rep) === only)
  const sel = list.find(o => key(o.rep) === selected) || null

  const choose = next => {
    setK(next)
    setSelected(null)
    setOnly(null)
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
          <strong>{polyaTotal.toLocaleString()}</strong>
          <span>Pólya, every x<sub>i</sub> = {k}: ({terms.join(" + ")}) / 12</span>
        </div>
      </div>

      <p className="bz-breakdown-label" id="bz-breakdown-label">
        Molecules by number of substituted positions
        {k > 2 ? ` (any of ${SUBSTITUENTS.slice(1, k).map(s => s.label).join(", ")})` : ""}.
        Click a column to show only those.
      </p>
      <div className="bz-breakdown">
        <table aria-labelledby="bz-breakdown-label">
          <thead>
            <tr>
              <th scope="row">Substituted</th>
              {brute.map((_, j) => (
                <th key={j} scope="col">
                  <button
                    type="button"
                    className={only === j ? "is-active" : ""}
                    aria-pressed={only === j}
                    onClick={() => setOnly(only === j ? null : j)}
                  >
                    {j}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Brute force</th>
              {brute.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Pólya</th>
              {polya.map((c, j) => (
                <td key={j} className={c === brute[j] ? "is-match" : "is-mismatch"}>
                  {c}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="bz-grid">
        {shown.map(o => (
          <Ring
            key={key(o.rep)}
            ring={o.rep}
            size={k === 4 ? 44 : 56}
            selected={selected === key(o.rep)}
            onClick={() => setSelected(selected === key(o.rep) ? null : key(o.rep))}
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
