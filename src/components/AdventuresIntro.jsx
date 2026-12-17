import React from "react"
import Fade from "react-reveal/Fade"

const AdventuresIntro = () => (
  <div className="map-wrapper" id="adventures">
    <Fade bottom cascade>
      <h1 className="adventures-title">Adventures</h1>
    </Fade>
    <p className="adventures-intro">
      Thirty-three places across four continents &mdash; hover a filled pin to
      see photos.
    </p>
  </div>
)

export default AdventuresIntro
