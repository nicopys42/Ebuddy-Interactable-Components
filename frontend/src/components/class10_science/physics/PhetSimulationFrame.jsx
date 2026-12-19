import React from 'react';

const SIMS = {
  'bending-light': {
    title: 'Bending Light',
    url: 'https://phet.colorado.edu/sims/html/bending-light/latest/bending-light_en.html',
    goal: 'Explore how light changes direction at a boundary.',
    prompts: ['Choose two different materials.', 'Move the laser and watch both angles.', 'Turn on the protractor and compare the measurements.'],
  },
  'circuit-construction-kit': {
    title: 'Circuit Construction Kit: DC',
    url: 'https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_en.html',
    goal: 'Build a circuit and measure what happens when you change it.',
    prompts: ['Build a loop with a battery and bulb.', 'Add a second bulb in series, then in parallel.', 'Use the meters to compare current and voltage.'],
  },
  'magnets-and-electromagnets': {
    title: 'Magnets and Electromagnets',
    url: 'https://phet.colorado.edu/sims/html/magnets-and-electromagnets/latest/magnets-and-electromagnets_en.html',
    goal: 'Explore how a coil, current and compass show magnetic fields.',
    prompts: ['Place a compass near the magnet or coil.', 'Reverse the battery and notice the compass.', 'Change the coil settings and compare field strength.'],
  },
  'color-vision': {
    title: 'Color Vision',
    url: 'https://phet.colorado.edu/sims/html/color-vision/latest/color-vision_en.html',
    goal: 'Investigate how light colour and the eye’s receptors affect what we see.',
    prompts: ['Compare a single-colour light with white light.', 'Mix red, green and blue light.', 'Change the object colour and explain what reaches the eye.'],
  },
  'balancing-chemical-equations': {
    title: 'Balancing Chemical Equations',
    url: 'https://phet.colorado.edu/sims/html/balancing-chemical-equations/latest/balancing-chemical-equations_en.html',
    goal: 'Change coefficients until every kind of atom is the same on both sides.',
    prompts: ['Open Introduce and pick “Make ammonia”.', 'Change one coefficient at a time and watch the balance scales.', 'Try the Game and balance three equations.'],
  },
  'ph-scale': {
    title: 'pH Scale',
    url: 'https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_en.html',
    goal: 'Test everyday liquids and see how water changes their pH.',
    prompts: ['Choose a liquid and read its pH.', 'Add water and watch the pH move towards 7.', 'Open Micro and compare H₃O⁺ and OH⁻ ions.'],
  },
  'build-a-molecule': {
    title: 'Build a Molecule',
    url: 'https://phet.colorado.edu/sims/html/build-a-molecule/latest/build-a-molecule_en.html',
    goal: 'Join atoms into molecules and check their formulas.',
    prompts: ['Build H₂O and CH₄ from the kit.', 'Use the 3D view to see the shape.', 'Make a molecule with a double bond, such as O₂ or CO₂.'],
  },
  'natural-selection': {
    title: 'Natural Selection',
    url: 'https://phet.colorado.edu/sims/html/natural-selection/latest/natural-selection_en.html',
    goal: 'See how a new variation spreads when the environment selects it.',
    prompts: ['Add a mate and start the bunnies.', 'Add a brown-fur mutation, then add wolves.', 'Watch the population graph over several generations.'],
  },
};

export default function PhetSimulationFrame({ simulationId }) {
  const sim = SIMS[simulationId];
  if (!sim) return null;
  return <section className="phet-activity" aria-label={`${sim.title} from PhET`}>
    <div className="phet-activity-guide">
      <div><span className="phet-activity-kicker">PHET · OPEN EXPLORATION</span><h2>{sim.title}</h2><p>{sim.goal}</p></div>
      <a href={sim.url} target="_blank" rel="noreferrer">Open in a new tab ↗</a>
    </div>
    <ol className="phet-activity-prompts">{sim.prompts.map((prompt,index)=><li key={prompt}><span>{index+1}</span>{prompt}</li>)}</ol>
    <div className="phet-activity-frame"><iframe src={sim.url} title={`PhET ${sim.title} interactive simulation`} allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /></div>
    <p className="phet-activity-attribution">Simulation by <a href="https://phet.colorado.edu" target="_blank" rel="noreferrer">PhET Interactive Simulations, University of Colorado Boulder</a>, licensed under <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noreferrer">CC BY-NC 4.0</a>. PhET’s license permits non-commercial use with attribution.</p>
  </section>;
}
