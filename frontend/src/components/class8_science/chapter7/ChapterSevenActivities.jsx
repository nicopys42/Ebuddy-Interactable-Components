import React, { useState } from 'react';
import Chalk from './Chalk.jsx';
import { States, Pour } from './States.jsx';
import StateComparison from './StateComparison.jsx';
import Syringes from './Syringes.jsx';
import DissolvingLevels from './DissolvingLevels.jsx';
import { ColourSpreads, ScentSpreads } from './Diffusion.jsx';
import './chapter7.css';

export const matterTopics = {
  '7.1': { title: 'What Is Matter Composed of?', examples: { 'Chalk from stick to speck': Chalk } },
  '7.2': { title: 'What Decides Different States of Matter?', examples: { 'Heat and cool a sample': States, 'Same water, different shape': Pour, 'Solid, liquid and gas': StateComparison } },
  '7.3': { title: 'How Does the Interparticle Spacing Differ in the Three States of Matter?', examples: { 'Air and water in sealed syringes': Syringes, 'Sugar and sand in water': DissolvingLevels } },
  '7.4': { title: 'How Do Particles Move in Different States of Matter?', examples: { 'Colour in warm and cool water': ColourSpreads, 'A scent across the room': ScentSpreads } },
};

export default function ChapterSevenActivities({ topic }) {
  const examples = matterTopics[topic].examples;
  const names = Object.keys(examples);
  const [selected, setSelected] = useState(names[0]);
  const Activity = examples[selected];
  return <div className="matter-chapter">
    {names.length > 1 && <nav className="chapter-four-examples" aria-label="Chapter 7 activities">
      {names.map(name => <button key={name} type="button" aria-pressed={selected === name} onClick={() => setSelected(name)}>{name}</button>)}
    </nav>}
    <Activity/>
  </div>;
}
