import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';

const Guide = createContext(null);
const soundListeners = new Set();
let soundEnabled = false;
let audio;
const subscribeSound = listener => {
  soundListeners.add(listener);
  return () => soundListeners.delete(listener);
};

export function playFeedback(drop = false) {
  if (!soundEnabled || audio?.state !== 'running') return;
  const notes = drop ? [420] : [587, 784];
  notes.forEach((frequency, index) => {
    const start = audio.currentTime + index * .12;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(.045, start + .012);
    gain.gain.exponentialRampToValueAtTime(.001, start + .15);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + .17);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  });
}

export function SoundToggle() {
  const enabled = useSyncExternalStore(subscribeSound, () => soundEnabled);
  async function toggle() {
    soundEnabled = !soundEnabled;
    soundListeners.forEach(listener => listener());
    if (!soundEnabled) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audio ??= new Audio();
      await audio.resume();
      playFeedback(true);
    } catch {
      soundEnabled = false;
      soundListeners.forEach(listener => listener());
    }
  }
  return <button type="button" aria-pressed={enabled} onClick={toggle}>{enabled ? 'Sound on' : 'Sound off'}</button>;
}

const memory = new Map();
function notesFor(chapter) {
  if (!memory.has(chapter)) {
    let notes = {};
    try { notes = JSON.parse(sessionStorage.getItem('science-notes-' + chapter)) || {}; } catch { /* Storage is optional. */ }
    memory.set(chapter, notes);
  }
  return memory.get(chapter);
}

// Register the current experiment's goal and record its finding once the model reaches it.
export function useObservation(id, reached, prompt, finding) {
  const setTask = useContext(Guide);
  useEffect(() => {
    if (!setTask) return;
    setTask({ id, reached, prompt, finding });
    return () => setTask(null);
  }, [setTask, id, reached, prompt, finding]);
}

export function ChapterFieldNotes({ chapter, children }) {
  const [task, setTask] = useState(null);
  const [notes, setNotes] = useState(() => notesFor(chapter));
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const saved = notesFor(chapter);
    if (!task?.reached || saved[task.id]) return;
    const next = { ...saved, [task.id]: task.finding };
    memory.set(chapter, next);
    try { sessionStorage.setItem('science-notes-' + chapter, JSON.stringify(next)); } catch { /* Keep session memory. */ }
    setNotes(next);
    playFeedback();
  }, [chapter, task]);
  const entries = Object.entries(notes);
  return <Guide.Provider value={setTask}>
    <div className="science-field">
      <div className="science-field-row">
        {task && <span role="status">{task.reached && notes[task.id] ? '✓ ' + task.finding : task.prompt}</span>}
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          Field notes · {entries.length}
        </button>
        <SoundToggle/>
      </div>
      {open && <div className="science-notebook" aria-label={'Chapter ' + chapter + ' field notes'}>
        {entries.length ? entries.map(([id, finding]) => <p key={id}>{finding}</p>) : <p>Your discoveries will appear here as you experiment.</p>}
      </div>}
    </div>
    {children}
  </Guide.Provider>;
}
