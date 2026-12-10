import React from 'react';
import './WireAndHeater.css';

export default function WireAndHeater() {
  return <section className="wire-heater" aria-labelledby="wire-heater-title">
    <p className="wire-heater-kicker">CHAPTER 1 · A QUESTION TO EXPLORE</p>
    <h2 id="wire-heater-title">How can electricity make heat?</h2>
    <p>Look inside a wire, then look at a heater.</p>
    <svg className="wire-heater-scene" viewBox="0 0 640 340" role="img" aria-label="A simplified cutaway shows electrons moving through a wire, alongside an electric heater with a glowing element.">
      <defs>
        <linearGradient id="wire-copper" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#efb47d" /><stop offset=".5" stopColor="#c77942" /><stop offset="1" stopColor="#a95e36" /></linearGradient>
        <marker id="heater-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#638a76" /></marker>
        <clipPath id="wire-inside"><rect x="40" y="133" width="230" height="59" rx="28" /></clipPath>
      </defs>
      <text x="155" y="65" textAnchor="middle" className="wire-heater-label">Inside a wire</text>
      <rect x="38" y="119" width="234" height="87" rx="39" fill="#556c67" />
      <rect x="40" y="133" width="230" height="59" rx="28" fill="url(#wire-copper)" />
      <g clipPath="url(#wire-inside)">{[0, 1, 2, 3].map((i) => <g key={i} className="wire-heater-electron" style={{ animationDelay: `${i * -1.5}s` }}><circle cx="58" cy={i % 2 ? 175 : 150} r="10" fill="#e4f3ff" stroke="#4c8fb4" strokeWidth="2" /><text x="58" y={i % 2 ? 180 : 155} textAnchor="middle" className="wire-heater-minus">−</text></g>)}</g>
      <text x="155" y="236" textAnchor="middle" className="wire-heater-caption">Moving electrons</text>
      <path d="M291 166 H355" fill="none" stroke="#638a76" strokeWidth="4" markerEnd="url(#heater-arrow)" />
      <rect x="383" y="92" width="196" height="149" rx="17" fill="#edf2ed" stroke="#7c9385" strokeWidth="4" />
      <rect x="403" y="110" width="156" height="108" rx="9" fill="#fff4e1" stroke="#d6c5a5" strokeWidth="2" />
      <path className="wire-heater-glow" d="M421 130 H541 M421 150 H541 M421 170 H541 M421 190 H541" />
      <path className="wire-heater-element" d="M421 130 H541 M421 150 H541 M421 170 H541 M421 190 H541" />
      <path d="M405 242 V253 M557 242 V253" stroke="#7c9385" strokeWidth="7" strokeLinecap="round" />
      <path className="wire-heater-wave" d="M445 83 q-7-8 0-16 q7-8 0-16 M480 83 q-7-8 0-16 q7-8 0-16 M515 83 q-7-8 0-16 q7-8 0-16" />
      <text x="481" y="282" textAnchor="middle" className="wire-heater-label">Electric heater</text>
    </svg>
    <p className="wire-heater-question">How can something moving inside a wire make the heater warm?</p>
    <p className="wire-heater-note">A simplified illustration. The moving dots represent electrons.</p>
  </section>;
}
