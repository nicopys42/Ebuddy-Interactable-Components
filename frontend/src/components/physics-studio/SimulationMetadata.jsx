import React from 'react';

export default function SimulationMetadata({ simulation }) {
  if (!simulation) return null;
  if (simulation.sourceType === 'phet-html') {
    return (
      <p className="simulation-attribution">
        {simulation.attribution} Licensed under <a href={simulation.licenseUrl} target="_blank" rel="noreferrer">{simulation.license}</a>. <a href={simulation.sourceUrl} target="_blank" rel="noreferrer">Source repository</a>.
      </p>
    );
  }
  return <p className="simulation-attribution">{simulation.attribution}</p>;
}
