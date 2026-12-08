import React, { useEffect, useState } from 'react';
import './BallCuriosity.css';

export default function BallCuriosity() {
  const [play, setPlay] = useState(0);
  const [question, setQuestion] = useState(false);
  useEffect(() => {
    setQuestion(false);
    const show = window.setTimeout(() => setQuestion(true), 1700);
    const hide = window.setTimeout(() => setQuestion(false), 4100);
    return () => { window.clearTimeout(show); window.clearTimeout(hide); };
  }, [play]);

  return <section className="ball-curiosity" aria-labelledby="ball-curiosity-title">
    <p className="ball-curiosity-kicker">CHAPTER 1 · A QUESTION TO EXPLORE</p>
    <h2 id="ball-curiosity-title">What happens at the top?</h2>
    <p>Watch a ball tossed into the air.</p>
    <svg className="ball-curiosity-scene" viewBox="0 0 640 360" role="img" aria-label="A ball rises from a person's hand, pauses at its highest point, and then falls back down.">
      <path d="M32 304 H608" stroke="#87a493" strokeWidth="4" strokeLinecap="round" />
      <circle cx="180" cy="181" r="21" fill="#ddb28d" />
      <path d="M179 202 L180 255 M180 219 L210 195 L235 175 M180 219 L151 240 M180 255 L154 302 M180 255 L205 302" fill="none" stroke="#496d5d" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <g key={play} className="ball-curiosity-ball"><circle cx="235" cy="168" r="14" fill="#d67a4f" stroke="#ad5535" strokeWidth="3" /><path d="M228 161 Q235 168 242 175" fill="none" stroke="#ffcf9f" strokeWidth="2" /></g>
      {question && <g className="ball-curiosity-prompt"><rect x="258" y="20" width="260" height="51" rx="12" fill="#fffdf5" stroke="#cddfd2" strokeWidth="2" /><text x="388" y="51" textAnchor="middle">Why doesn’t it stay there?</text></g>}
    </svg>
    <button type="button" onClick={() => setPlay((value) => value + 1)}>Watch again</button>
    <p className="ball-curiosity-note">What might be acting on the ball, even at the top?</p>
  </section>;
}
