import React from 'react';

export default function GasParticles({ count, left, right, top, bottom, radius, fill, stroke, paused = false, durationScale = 1 }) {
  return <g fill={fill} stroke={stroke} strokeWidth="1.2" style={{
    '--gas-left': `${left}px`, '--gas-right': `${right}px`,
    '--gas-top': `${top}px`, '--gas-bottom': `${bottom}px`,
  }}>
    {Array.from({ length: count }, (_, i) => {
      const startX = ((i * 37 + 11) % 97) / 97;
      const startY = ((i * 23 + 41) % 89) / 89;
      const timeX = (2.4 + (i % 7) * .27) * durationScale;
      const timeY = (2.1 + (i % 5) * .41) * durationScale;
      // Each axis reverses at its own wall. Offsets spread the starting positions and directions.
      const phaseX = i % 2 ? 2 - startX : startX;
      const phaseY = i % 3 ? startY : 2 - startY;
      return <circle key={i} className="matter-gas-particle" r={radius}
        cx={left + startX * (right - left)} cy={top + startY * (bottom - top)}
        style={{
          animationDuration: `${timeX}s, ${timeY}s`,
          animationDelay: `${-phaseX * timeX}s, ${-phaseY * timeY}s`,
          animationPlayState: paused ? 'paused' : 'running',
        }}/>;
    })}
  </g>;
}
