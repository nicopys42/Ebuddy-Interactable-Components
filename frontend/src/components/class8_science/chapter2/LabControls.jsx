import React, { useEffect, useRef, useState } from 'react';

export function Scene({ source, title, prompt, children, note }) {
  return <section className="living-lab">
    <p className="living-source">{source}</p>
    <h2>{title}</h2>
    {prompt && <p className="living-prompt">{prompt}</p>}
    {children}
    {note && <p className="living-note">{note}</p>}
  </section>;
}

export function Choices({ label, items, value, onChange }) {
  return <div className="living-choices" role="group" aria-label={label}>
    {items.map(item => <button type="button" key={item} aria-pressed={value === item} onClick={() => onChange(item)}>{item}</button>)}
  </div>;
}

// Manual scrubbing and playback share a single clock. Pausing preserves the exact frame.
export function useTimeline(duration = 5000) {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [restartId, setRestartId] = useState(0);
  const current = useRef(0);
  function seek(value) {
    setPlaying(false);
    current.current = value;
    setProgress(value);
  }
  function toggle() {
    if (current.current >= 1) seek(0);
    setPlaying(active => !active);
  }
  function restart() {
    current.current = 0;
    setProgress(0);
    setPlaying(true);
    setRestartId(value => value + 1);
  }
  useEffect(() => {
    if (!playing) return;
    let frame;
    const start = performance.now() - current.current * duration;
    function tick(now) {
      const value = Math.max(0, Math.min(1, (now - start) / duration));
      current.current = value;
      setProgress(value);
      if (value < 1) frame = requestAnimationFrame(tick);
      else setPlaying(false);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, playing, restartId]);
  return { progress, playing, seek, toggle, restart };
}

export function Playback({ timeline, label, valueText, playLabel }) {
  return <div className="living-playback">
    <button type="button" onClick={timeline.toggle}>{timeline.playing ? 'Pause' : timeline.progress >= 1 ? 'Replay' : timeline.progress > 0 ? 'Resume' : playLabel}</button>
    <details><summary>Scrub time</summary><label>{label}<input type="range" min="0" max="100" value={Math.round(timeline.progress * 100)}
      aria-valuetext={valueText} onChange={event => timeline.seek(Number(event.target.value) / 100)} /></label></details>
    <output>{valueText}</output>
  </div>;
}
