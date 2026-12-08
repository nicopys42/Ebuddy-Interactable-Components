import React from 'react';

const SIMULATION_URL = '/sims/geometric-optics-basics_en.html';
const PHET_LICENSE_URL = 'https://creativecommons.org/licenses/by-nc/4.0/';
const PHET_URL = 'https://phet.colorado.edu';

export default function GeometricOpticsSimulation() {
  return (
    <section className="phet-optics" aria-labelledby="phet-optics-title">
      <div className="phet-optics-heading">
        <div>
          <p className="phet-optics-kicker">PHET INTERACTIVE SIMULATION</p>
          <h2 id="phet-optics-title">Explore reflection and refraction</h2>
          <p>Choose a mirror or a transparent material in the simulation, then move the ray and compare what happens at the surface.</p>
        </div>
        <a href={SIMULATION_URL} target="_blank" rel="noreferrer">Open in new tab</a>
      </div>
      <div className="phet-optics-frame">
        <iframe
          src={SIMULATION_URL}
          title="PhET Geometric Optics Basics simulation"
          width="800"
          height="600"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <p className="phet-optics-note"><strong>Notice:</strong> a mirror reflects light; refraction happens when light enters a different transparent medium and changes direction.</p>
      <p className="phet-optics-attribution">Simulation by <a href={PHET_URL} target="_blank" rel="noreferrer">PhET Interactive Simulations, University of Colorado Boulder</a>, licensed under <a href={PHET_LICENSE_URL} target="_blank" rel="noreferrer">CC BY-NC 4.0</a>.</p>
    </section>
  );
}
