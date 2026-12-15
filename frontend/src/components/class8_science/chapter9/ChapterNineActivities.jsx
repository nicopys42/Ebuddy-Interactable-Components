import React, { useState } from 'react';
import Saturation from './Saturation.jsx';
import SolutionView from './SolutionView.jsx';
import Concentration from './Concentration.jsx';
import WarmingSolution from './WarmingSolution.jsx';
import DissolvedOxygen from './DissolvedOxygen.jsx';
import DensityLab from './DensityLab.jsx';
import Meniscus from './Meniscus.jsx';
import FloatingEgg from './FloatingEgg.jsx';
import { PressureDensity } from './GasDensity.jsx';
import IceDensity from './IceDensity.jsx';
import HotAirBalloon from './HotAirBalloon.jsx';
import DensityComparison from './DensityComparison.jsx';
import { DiscoveryScope } from './Discovery.jsx';
import './chapter9.css';

export const solutionTopics={
  '9.1':{title:'What Are Solute, Solvent, and Solution?',examples:{'Look inside a solution':SolutionView}},
  '9.2':{title:'How Much Solute Can a Fixed Amount of Solvent Dissolve?',examples:{'Keep adding salt':Saturation,'Compare concentration':Concentration}},
  '9.2.1':{title:'How Does Temperature Affect the Solubility of a Solute?',examples:{'Warm a baking soda solution':WarmingSolution}},
  '9.3':{title:'Solubility of Gases',examples:{'Oxygen in warm and cool water':DissolvedOxygen}},
  '9.4':{title:'Why Do Objects Float or Sink in Water?',examples:{'Make an egg float':FloatingEgg}},
  '9.5':{title:'What Is Density?',examples:{'Compare wood and aluminium':DensityComparison}},
  '9.5.1':{title:'Determination of Density',examples:{'Measure a stone’s density':DensityLab,'Read the meniscus':Meniscus}},
  '9.5.2':{title:'Effect of Temperature on Density',examples:{'Fly a hot-air balloon':HotAirBalloon,'Why ice floats':IceDensity}},
  '9.5.3':{title:'Effect of Pressure on Density',examples:{'Compress a sealed sample of air':PressureDensity}},
};

export default function ChapterNineActivities({topic}) {
  const examples=solutionTopics[topic].examples,names=Object.keys(examples);
  const [selected,setSelected]=useState(names[0]);
  const active=Object.hasOwn(examples,selected)?selected:names[0],Activity=examples[active];
  const missions={
    'Fly a hot-air balloon':['balloon','Turn up the burner, then reduce the heat to bring the balloon down.'],
    'Look inside a solution':['solution','Scoop salt or sand into the water and stir. Use fresh water for the other trial.'],
    'Keep adding salt':['saturation','Keep adding and stirring until some salt stays behind.'],
    'Compare concentration':['concentration','Make B match A using the salt packet and water jug.'],
    'Warm a baking soda solution':['warming','Move the thermometer upwards and watch the baking soda.'],
    'Oxygen in warm and cool water':['oxygen','Warm the pond and watch the dissolved oxygen.'],
    'Make an egg float':['egg','Can you make this egg float without changing the egg?'],
    'Compare wood and aluminium':['density','Find a piece of wood with the same mass as the aluminium.'],
    'Measure a stone’s density':['lab','Zero the empty dish, then measure the same stone on both instruments.'],
    'Read the meniscus':['meniscus','Move your eye until the line of sight is level with the meniscus.'],
    'Why ice floats':['ice','Tap the floating ice to look inside its structure.'],
    'Compress a sealed sample of air':['pressure','Push the piston down. Fit the same air into less space.'],
  };
  const [id,prompt]=missions[active];
  return <div className="solutions-chapter"><DiscoveryScope id={id} prompt={prompt}>
    {names.length>1&&<nav className="chapter-four-examples" aria-label="Chapter 9 activities">
      {names.map(name=><button type="button" key={name} aria-pressed={active===name} onClick={()=>setSelected(name)}>{name}</button>)}
    </nav>}
    <Activity/>
  </DiscoveryScope></div>;
}
