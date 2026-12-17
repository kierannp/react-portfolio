import React from "react"

// Smooth-scroll to a section (what gatsby-plugin-smoothscroll did).
const scrollTo = selector =>
  document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" })

const Navbar = () => {
  return (
    <div className="section">
      <div className="container">
        <div className="navbar-wrapper">
          <div
            role="button"
            onClick={() => scrollTo("#home")}
            className="name"
            tabIndex={0}
          >
            Kieran Nehil-Puleo
          </div>
          <div className="links-wrapper">
            <button onClick={() => scrollTo("#about")}>About</button>
            <button onClick={() => scrollTo("#work")}>Projects</button>
            <button onClick={() => scrollTo("#skills")}>Skills</button>
            <button onClick={() => scrollTo("#adventures")}>Adventures</button>
            <a className="nav-link" href="/writing/">Writing</a>
            <button className="nav-cta" onClick={() => scrollTo("#contact")}>
              Work with me
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Navbar
