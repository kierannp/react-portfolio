import React from "react"
import katex from "katex"

// Static figure: three ways to draw random molecules, and what each one is
// uniform over. Formulas rendered by KaTeX at build time.

const tex = s => ({ __html: katex.renderToString(s, { throwOnError: true, displayMode: true }) })

const STRATEGIES = [
  {
    name: "Sample labellings",
    steps: ["random labelling", "canonicalise", "molecule"],
    p: String.raw`P(M) \propto \frac{1}{|\mathrm{Aut}(M)|}`,
    plus: "Fast; works at any size",
    minus: "Symmetric molecules are under-sampled",
    biased: true,
  },
  {
    name: "Sample representatives",
    steps: ["enumerate one labelling per orbit", "pick one uniformly"],
    p: String.raw`P(M) = \frac{1}{N}`,
    plus: "Exactly uniform",
    minus: "Needs the full list, so only where enumeration works",
  },
  {
    name: "Correct with symmetry",
    steps: ["random labelling", "compute |Aut(M)|", "keep with probability |Aut(M)| / |G|, or weight by |Aut(M)|"],
    p: String.raw`P(M) = \frac{1}{N}`,
    plus: "Uniform without enumerating anything",
    minus: "Discards draws, or needs weighted statistics",
  },
]

export default function SamplingStrategies() {
  return (
    <figure className="widget strat">
      <ol className="strat-list">
        {STRATEGIES.map(s => (
          <li key={s.name} className={s.biased ? "is-biased" : "is-uniform"}>
            <strong>{s.name}</strong>
            <ol className="strat-steps">
              {s.steps.map(t => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            <div className="strat-p" dangerouslySetInnerHTML={tex(s.p)} />
            <p className="strat-plus">
              <span aria-hidden="true">+</span> {s.plus}
            </p>
            <p className="strat-minus">
              <span aria-hidden="true">−</span> {s.minus}
            </p>
          </li>
        ))}
      </ol>
      <figcaption>
        Three ways to draw random molecules. N is the number of distinct molecules and
        |Aut(M)| the number of symmetries that leave M unchanged. Only the first is biased,
        and it is the one you get by default.
      </figcaption>
    </figure>
  )
}
