import React, { useMemo, useState } from "react"
import { SYMMETRIES, orbits, key, Ring } from "./BenzeneCounter.jsx"

// Interactive figure: draw random labellings of the H/X benzene ring and
// compare how often each molecule turns up with plain sampling and with
// symmetry-corrected (rejection) sampling.

const G = SYMMETRIES.length // 12
const N_POS = 6

export default function SamplingSimulator() {
  const mols = useMemo(() => {
    const list = orbits(2)
    return list.map(o => ({
      rep: o.rep,
      orbit: o.members.length,
      aut: G / o.members.length, // orbit–stabiliser
      members: o.members,
    }))
  }, [])
  const indexOf = useMemo(() => {
    const m = new Map()
    mols.forEach((mol, i) => mol.members.forEach(k => m.set(k, i)))
    return m
  }, [mols])

  const empty = () => ({ draws: 0, kept: 0, plain: new Array(mols.length).fill(0), corrected: new Array(mols.length).fill(0) })
  const [st, setSt] = useState(empty)

  const draw = n => {
    setSt(prev => {
      const plain = prev.plain.slice()
      const corrected = prev.corrected.slice()
      let kept = prev.kept
      for (let d = 0; d < n; d++) {
        const ring = Array.from({ length: N_POS }, () => (Math.random() < 0.5 ? 0 : 1))
        const i = indexOf.get(key(ring))
        plain[i]++
        // keep with probability |Aut(M)| / |G|
        if (Math.random() < mols[i].aut / G) {
          corrected[i]++
          kept++
        }
      }
      return { draws: prev.draws + n, kept, plain, corrected }
    })
  }

  const total = 2 ** N_POS
  const uniform = 1 / mols.length
  const scale = 0.2 // bar full width = 20%
  const pct = x => `${Math.min(100, (x / scale) * 100)}%`

  return (
    <figure className="widget sim">
      <div className="sim-controls">
        <button type="button" onClick={() => draw(100)}>Draw 100</button>
        <button type="button" onClick={() => draw(1000)}>Draw 1,000</button>
        <button type="button" onClick={() => draw(10000)}>Draw 10,000</button>
        <button type="button" className="sim-reset" onClick={() => setSt(empty())}>
          Reset
        </button>
        <span className="sim-count" aria-live="polite">
          {st.draws.toLocaleString()} draws · {st.kept.toLocaleString()} kept
          {st.draws > 0 && ` (${((st.kept / st.draws) * 100).toFixed(1)}%)`}
        </span>
      </div>

      <div className="sim-table" role="table" aria-label="How often each molecule is drawn">
        <div className="sim-row sim-head" role="row">
          <span role="columnheader">Molecule</span>
          <span role="columnheader" className="sim-cells-col">Labellings</span>
          <span role="columnheader">|Aut|</span>
          <span role="columnheader">Plain sampling</span>
          <span role="columnheader">Symmetry-corrected</span>
        </div>
        {mols.map((m, i) => {
          const p = st.draws ? st.plain[i] / st.draws : 0
          const c = st.kept ? st.corrected[i] / st.kept : 0
          return (
            <div className="sim-row" role="row" key={key(m.rep)}>
              <span role="cell" className="sim-mol">
                <Ring ring={m.rep} size={34} />
              </span>
              <span role="cell" className="sim-cells-col">
                <span className="sim-cells" aria-label={`${m.orbit} labellings`}>
                  {Array.from({ length: m.orbit }, (_, j) => (
                    <i key={j} />
                  ))}
                </span>
              </span>
              <span role="cell" className="sim-aut">{m.aut}</span>
              <span role="cell" className="sim-bar-cell">
                <span className="sim-bar">
                  <span className="sim-fill" style={{ width: pct(p) }} />
                  <span className="sim-expect" style={{ left: pct(m.orbit / total) }} title={`expected ${m.orbit}/64`} />
                </span>
                <span className="sim-val">{st.draws ? `${(p * 100).toFixed(1)}%` : `${m.orbit}/64`}</span>
              </span>
              <span role="cell" className="sim-bar-cell">
                <span className="sim-bar">
                  <span className="sim-fill sim-fill-c" style={{ width: pct(c) }} />
                  <span className="sim-expect" style={{ left: pct(uniform) }} title="expected 1/13" />
                </span>
                <span className="sim-val">{st.kept ? `${(c * 100).toFixed(1)}%` : "1/13"}</span>
              </span>
            </div>
          )
        })}
      </div>

      <figcaption>
        Each draw puts H or X on every position at random. Plain sampling reports the
        molecule; the corrected sampler keeps it with probability |Aut(M)|/12. Tick marks
        show the expected frequencies: proportional to orbit size for plain sampling,
        1/13 for every molecule once corrected.
      </figcaption>
    </figure>
  )
}
