import React from 'react';
import './SandAndStars.css';

// Seeded positions keep the scene stable while avoiding rows or a grid.
function scatter(count, seed) {
  let state = seed;
  const next = () => { state = (state * 16807) % 2147483647; return (state - 1) / 2147483646; };
  return Array.from({ length: count }, () => ({ x: next(), y: next(), size: next(), tilt: next() }));
}
const stars = scatter(42, 28913);
const sand = scatter(85, 93271);
const grains = scatter(35, 4819).filter(({ x, y }) => (x - .5) ** 2 + (y - .5) ** 2 < .19);

export default function SandAndStars() {
  return <section className="sand-stars" aria-labelledby="sand-stars-title">
    <p className="sand-stars-kicker">CHAPTER 1 · A QUESTION TO EXPLORE</p>
    <h2 id="sand-stars-title">Which might be more?</h2>
    <p>Imagine trying to count them all…</p>
    <svg className="sand-stars-scene" viewBox="0 0 640 390" role="img" aria-label="Stars in our galaxy and a magnified patch of sand. A few stars and grains are numbered, but the total remains a question.">
      <defs>
        <path id="counting-star" d="M0 -8 L2 -2.6 L7.6 -2.5 L3 1 L4.8 7 L0 3.5 L-4.8 7 L-3 1 L-7.6 -2.5 L-2 -2.6 Z" />
        <clipPath id="sand-inset-clip"><circle cx="505" cy="230" r="91" /></clipPath>
      </defs>
      <rect x="0" y="0" width="320" height="390" fill="#1d2946" />
      <rect x="320" y="0" width="320" height="390" fill="#f7e7c5" />
      <path d="M0 322 Q78 288 160 319 T320 312 V390 H0 Z" fill="#303f58" />
      <path d="M320 182 Q384 136 446 173 T640 148 V390 H320 Z" fill="#dab378" />
      <path d="M320 283 Q375 252 435 272 T640 250 V390 H320 Z" fill="#c99458" />
      {stars.map((s, i) => <use key={i} href="#counting-star" transform={`translate(${16 + s.x * 287} ${33 + s.y * 245}) scale(${.35 + s.size * .65}) rotate(${s.tilt * 40})`} className="sand-stars-star" style={{ animationDelay: `${-s.tilt * 3}s` }} />)}
      {[[42, 62], [116, 115], [218, 86]].map(([x, y], i) => <g key={i}><use href="#counting-star" transform={`translate(${x} ${y}) scale(1.05)`} fill="#fff1ae" /><text x={x + 11} y={y - 5} className="count-star">{i + 1}</text></g>)}<text x="165" y="211" className="count-star">…</text>
      {sand.map((s, i) => <circle key={i} cx={329 + s.x * 300} cy={282 + s.y * 82} r={.7 + s.size * 1.4} fill="#f7dfae" opacity=".75" />)}
      <circle cx="368" cy="252" r="11" fill="none" stroke="#6a4b2d" strokeWidth="2" strokeDasharray="3 3" />
      <path d="M378 244 L415 208 M378 259 L415 265" fill="none" stroke="#6a4b2d" strokeWidth="2" />
      <circle cx="505" cy="230" r="91" fill="#fae8c1" stroke="#765335" strokeWidth="4" />
      <g clipPath="url(#sand-inset-clip)">
        {grains.map((g, i) => <ellipse key={i} cx={419 + g.x * 172} cy={144 + g.y * 172} rx={4 + g.size * 3} ry={3 + g.size * 2} transform={`rotate(${g.tilt * 150} ${419 + g.x * 172} ${144 + g.y * 172})`} fill={i % 3 === 0 ? '#b97f49' : i % 3 === 1 ? '#e1b77b' : '#94704a'} />)}
        {[[456, 205], [505, 187], [539, 239]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="7" ry="5" fill="#a16f3f" stroke="#fff3d8" /><text x={x + 9} y={y - 6} className="count-sand">{i + 1}</text></g>)}<text x="475" y="279" className="count-sand">…</text>
      </g>
      <text x="160" y="355" textAnchor="middle" className="sand-stars-light">Stars in our galaxy</text>
      <text x="480" y="355" textAnchor="middle" className="sand-stars-dark">A closer look at sand</text>
    </svg>
    <p className="sand-stars-question">Are there more grains of sand on all the world’s beaches and deserts, or more stars in our galaxy?</p>
    <p className="sand-stars-note">How could we even begin to estimate them?</p>
  </section>;
}
