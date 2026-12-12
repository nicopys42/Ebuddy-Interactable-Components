import { useEffect, useRef, useState } from 'react';

// Keep motion independent of refresh rate, with one clock for positions and wheels.
export function useForceMotion(initial, evolve, autoplay=false) {
  const current=useRef(initial), step=useRef(evolve);
  step.current=evolve;
  const [state,setState]=useState(initial);
  const [running,setRunning]=useState(()=>autoplay&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function update(next) {
    current.current=typeof next==='function'?next(current.current):next;
    setState(current.current);
  }
  useEffect(()=>{
    if(!running) return;
    let frame, previous;
    function tick(now) {
      const dt=previous===undefined?0:Math.min(.04,(now-previous)/1000);
      previous=now;
      const next=step.current(current.current,dt);
      if(next!==current.current) {current.current=next;setState(next);}
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[running]);
  return {state,update,running,setRunning};
}

