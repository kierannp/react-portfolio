import React from "react"

// Static figure (no client directive needed): the usual computational
// screening funnel, with candidate generation as step 0. Built from HTML so it
// reflows to a vertical stack on phones.

const STAGES = [
  {
    step: "0",
    name: "Generate candidates",
    what: "Enumerate, sample at random, search (genetic algorithms, Monte Carlo), or draw from a generative model",
    count: "10⁶–10¹¹",
    width: 100,
    key: true,
  },
  {
    step: "1",
    name: "Filter",
    what: "Cheap screens: valence and stability rules, descriptors, ML surrogates, docking",
    count: "10³–10⁵",
    width: 70,
  },
  {
    step: "2",
    name: "Simulate",
    what: "Expensive physics: molecular dynamics, DFT, free energies with enhanced sampling (umbrella sampling, metadynamics)",
    count: "10²–10⁴",
    width: 45,
  },
  {
    step: "3",
    name: "Analyse",
    what: "Rank, find structure–property trends, pick candidates for the lab",
    count: "10–10²",
    width: 22,
  },
]

export default function ScreeningWorkflow() {
  return (
    <figure className="widget flow">
      <ol className="flow-stages">
        {STAGES.map(s => (
          <li key={s.step} className={s.key ? "is-key" : undefined}>
            <span className="flow-step">Step {s.step}</span>
            <strong>{s.name}</strong>
            <span className="flow-what">{s.what}</span>
            <span className="flow-count">
              <span className="flow-bar" style={{ width: `${s.width}%` }} aria-hidden="true" />
              <span>~{s.count} molecules</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="flow-loop">
        <strong>Then loop:</strong> results feed back into step 0. Adjust the
        building blocks or rules and generate again. Guided searches such as
        genetic algorithms run this loop many times, scoring each generation
        with steps 1–2.
      </p>
      <figcaption>
        A typical computational screening study. Counts are rough orders of magnitude.
        Every later step can only rank what step 0 produced: a molecule that is never
        generated is never simulated.
      </figcaption>
    </figure>
  )
}
