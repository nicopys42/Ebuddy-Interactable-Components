import React, { useEffect, useState } from 'react';
import './PuriCuriosity.css';
import { useObservation } from '../ScienceDiscoveries.jsx';

export default function PuriCuriosity() {
  const [heated, setHeated] = useState(false);
  const [questions, setQuestions] = useState(false);
  useEffect(() => {
    if (!heated) { setQuestions(false); return undefined; }
    const timer = window.setTimeout(() => setQuestions(true), 1800);
    return () => window.clearTimeout(timer);
  }, [heated]);

  useObservation('puri', questions,
    'Heat the oil. Which layer stretches farther?',
    'The upper layer stretched thin. What pushed it up?');
  return <section className="puri-curiosity" aria-labelledby="puri-title">
    <p className="puri-kicker">CHAPTER 1 · LOOK CLOSER</p>
    <h2 id="puri-title">Why is one side of a puri thinner?</h2>
    <p>Look inside the pan as the puri heats up.</p>
    <svg className="puri-scene" viewBox="0 0 640 370" role="img" aria-label={heated ? 'A cutaway of a puffed puri in oil, with a thin upper layer and thicker lower layer. What pushes it apart?' : 'A cutaway of a flat puri in oil in a pan.'}>
      <defs><marker id="puri-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#c85d46" /></marker></defs>
      {heated && <g className="puri-flames" aria-hidden="true">{[175, 225, 275, 325, 375, 425, 475].map((x, i) => <path key={x} style={{ animationDelay: `${i * -0.13}s` }} d={`M${x - 18} 357 C${x - 21} 343 ${x - 8} 325 ${x} 302 C${x + 8} 325 ${x + 21} 343 ${x + 18} 357 Z`} />)}</g>}
      <path className="puri-pan" d="M92 222 V307 Q92 314 99 314 H541 Q548 314 548 307 V222" />
      <path className="puri-oil" d="M102 225 H538 V302 H102 Z" />
      <path className="puri-pan-rim" d="M92 222 V307 Q92 314 99 314 H541 Q548 314 548 307 V222" />
      <text x="467" y="269" className="puri-oil-label">Oil</text>
      <text x="557" y="312" className="puri-label">Pan</text>
      <path className="puri-inside" d={heated ? 'M192 218 C205 81 435 81 448 218 Q320 232 192 218 Z' : 'M192 218 C205 202 435 202 448 218 Q320 232 192 218 Z'} />
      <path className="puri-top" d={heated ? 'M192 218 C205 81 435 81 448 218' : 'M192 218 C205 202 435 202 448 218'} />
      <path className="puri-bottom" d="M192 218 Q320 232 448 218" />
      {questions && <g className="puri-questions" aria-hidden="true">
        <path d="M320 189 V142 M285 191 L253 160 M355 191 L387 160" className="puri-push" markerEnd="url(#puri-arrow)" />
        <text x="320" y="185" textAnchor="middle" className="puri-mystery">?</text>
        <path d="M329 102 L455 62 H505 M442 222 L476 174 H505" className="puri-leader" />
        <text x="510" y="58" className="puri-label">Thin top</text><text x="510" y="76" className="puri-why">Why?</text>
        <text x="510" y="171" className="puri-label">Thick bottom</text><text x="510" y="189" className="puri-why">Why?</text>
      </g>}
    </svg>
    <div className="puri-controls"><button type="button" onClick={() => setHeated((value) => !value)}>{heated ? 'Reset' : 'Heat the oil'}</button><p aria-live="polite">{questions ? 'What could be pushing the puri apart?' : heated ? 'Watch the puri…' : 'What do you think will happen?'}</p></div>
    {questions && <p className="puri-question">Why might the top be thinner than the bottom?</p>}
  </section>;
}
