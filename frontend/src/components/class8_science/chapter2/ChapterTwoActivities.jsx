import React, { useState } from 'react';
import CellSlides from './CellSlides.jsx';
import CellComparison from './CellComparison.jsx';
import OstrichEgg from './OstrichEgg.jsx';
import { CellJobs } from './BodyCells.jsx';
import Organisation from './Organisation.jsx';
import PondDrop from './PondDrop.jsx';
import SoilSuspension from './SoilSuspension.jsx';
import VirusDiagram from './VirusDiagram.jsx';
import CellLife from './CellLife.jsx';
import CurdFormation from './CurdFormation.jsx';
import { Compost, Dough } from './MicrobesAtWork.jsx';
import './chapter2.css';

const cellExamples = {'Microscope slides': CellSlides, 'Animal and plant cells': CellComparison, 'Ostrich egg': OstrichEgg};
const microbeExamples = {'Pond water': PondDrop, 'Soil suspension': SoilSuspension, 'Virus diagram': VirusDiagram};
const foodExamples = {'Yeast and dough': Dough, 'Curd formation': CurdFormation};

function Examples({ items, label }) {
  const [example,setExample]=useState(Object.keys(items)[0]);
  const Example = items[example];
  return <>
    <nav className="chapter-four-examples" aria-label={label}>
      {Object.keys(items).map(name=><button type="button" key={name} aria-pressed={name===example} onClick={()=>setExample(name)}>{name}</button>)}
    </nav>
    <Example/>
  </>;
}

export const livingTopics = {
  '2.1': { title: 'What Is a Cell?', examples: cellExamples },
  '2.1.1': { title: 'Variation in shape and structure of cells', scene: CellJobs },
  '2.2': { title: 'What Are the Levels of Organisation in the Body of a Living Organism?', scene: Organisation },
  '2.3': { title: 'What Are Microorganisms?', examples: microbeExamples },
  '2.4.1': { title: 'Key players in cleaning the environment', scene: Compost },
  '2.4.2': { title: 'Microorganisms and food', examples: foodExamples },
  '2.5': { title: 'Why Is the Cell Considered a Basic Unit of Life?', scene: CellLife },
};

export default function ChapterTwoActivities({ topic }) {
  const { scene: Scene, examples, title } = livingTopics[topic];
  if (examples) return <Examples key={topic} items={examples} label={title}/>;
  return <Scene />;
}
