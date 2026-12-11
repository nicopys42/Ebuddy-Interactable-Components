import React, { useEffect, useRef, useState } from 'react';

export const ramp = (value,start,end) => Math.max(0,Math.min(1,(value-start)/(end-start)));

// One clock drives every moving part. A stage repeats until the student chooses Next.
export function useWeatherLoop(stage, duration=6000) {
  const [playing,setPlaying]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [progress,setProgress]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches ? .6 : 0);
  const current=useRef(progress);
  useEffect(()=>{
    current.current=playing?0:.6;
    setProgress(current.current);
  },[stage]);
  useEffect(()=>{
    if(!playing) return;
    let frame;
    const start=performance.now()-current.current*duration;
    function tick(now) {
      current.current=((now-start)%duration)/duration;
      setProgress(current.current);
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[stage,duration,playing]);
  return {progress,playing,toggle:()=>setPlaying(value=>!value)};
}

export function bezier(points,t) {
  const s=1-t;
  return [0,1].map(axis=>s*s*s*points[0][axis]+3*s*s*t*points[1][axis]+3*s*t*t*points[2][axis]+t*t*t*points[3][axis]);
}

export function AirFlow({ points, progress, color='#558c9d', count=4, width=2.5 }) {
  const end=points[3], control=points[2];
  const angle=Math.atan2(end[1]-control[1],end[0]-control[0])*180/Math.PI;
  return <g fill={color} stroke={color} strokeWidth={width}>
    <path d={`M${points[0]} C${points[1]} ${points[2]} ${points[3]}`} fill="none" opacity=".55"/>
    <path d="M-8 -4 L0 0 L-8 4" transform={`translate(${end}) rotate(${angle})`} fill="none"/>
    {Array.from({length:count},(_,i)=>{
      const t=(progress+i/count)%1, point=bezier(points,t);
      return <circle key={i} cx={point[0]} cy={point[1]} r="3.5" stroke="none" opacity={Math.sin(Math.PI*t)}/>;
    })}
  </g>;
}

export function Cloud({ x, y, scale=1, fill='#c7d4d1', opacity=1 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
    <path d="M-132 30 C-170 24 -170 -21 -137 -26 C-141 -67 -89 -85 -63 -58
      C-45 -106 26 -101 43 -63 C78 -83 120 -61 119 -31 C161 -30 171 19 133 32Z"
      fill={fill} stroke="#7c9696" strokeWidth="2"/>
    <path d="M-126 -14 Q-112 -46 -82 -39 M-45 -65 Q-16 -86 13 -69" fill="none"
      stroke="#edf2e7" strokeWidth="5" strokeLinecap="round" opacity=".5"/>
  </g>;
}

export function WeatherStages({ labels, current, onChange, loop }) {
  return <div className="weather-stage-controls">
    <button type="button" onClick={()=>onChange(current-1)} disabled={current===0}>Back</button>
    <div className="weather-stage-readout">
      <output role="status">{current+1} / {labels.length} · {labels[current]}</output>
      {loop && <button type="button" className="weather-loop-toggle" onClick={loop.toggle}
        aria-label={loop.playing?'Pause animation':'Play animation'}>{loop.playing?'Pause':'Play'}</button>}
    </div>
    <button type="button" onClick={()=>onChange(current===labels.length-1?0:current+1)}>
      {current===labels.length-1?'Start again':'Next'}
    </button>
  </div>;
}
