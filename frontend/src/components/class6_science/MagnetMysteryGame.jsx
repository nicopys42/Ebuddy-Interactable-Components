import React, { useState, useCallback } from 'react';
import { RotateCcw, Sparkles, FlipHorizontal, CheckCircle2, XCircle, HelpCircle } from 'lucide-react';

const BAR_ROLES = [
  { id: 'magnet', label: 'Permanent Magnet' },
  { id: 'iron', label: 'Magnetic Iron Bar' },
  { id: 'nonmag', label: 'Non-Magnetic Brass/Plastic Bar' },
];

function shuffleRoles() {
  const arr = [...BAR_ROLES];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return { A: arr[0].id, B: arr[1].id, C: arr[2].id };
}

function getInteraction(role1, role2, flipped1, flipped2) {
  if (role1 === 'nonmag' || role2 === 'nonmag') {
    return { type: 'none', text: 'No attraction or repulsion — at least one bar is non-magnetic.' };
  }
  if (
    (role1 === 'magnet' && role2 === 'iron') ||
    (role1 === 'iron' && role2 === 'magnet')
  ) {
    return { type: 'attract', text: 'Strong attraction! Both ends of the iron bar are pulled toward either pole of a magnet.' };
  }
  if (role1 === 'magnet' && role2 === 'magnet') {
    return flipped1 === flipped2
      ? { type: 'repel', text: 'Repulsion! Like poles face each other.' }
      : { type: 'attract', text: 'Attraction! Unlike poles face each other.' };
  }
  return { type: 'none', text: 'No interaction.' };
}

export default function MagnetMysteryGame() {
  const [roles, setRoles] = useState(() => shuffleRoles());
  const [bar1, setBar1] = useState('A');
  const [bar2, setBar2] = useState('B');
  const [flip1, setFlip1] = useState(false);
  const [flip2, setFlip2] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [guesses, setGuesses] = useState({ A: '', B: '', C: '' });
  const [submitted, setSubmitted] = useState(false);

  const newRound = useCallback(() => {
    setRoles(shuffleRoles());
    setBar1('A');
    setBar2('B');
    setFlip1(false);
    setFlip2(false);
    setLastResult(null);
    setHistory([]);
    setGuesses({ A: '', B: '', C: '' });
    setSubmitted(false);
  }, []);

  const handleTest = () => {
    if (bar1 === bar2) {
      setLastResult({ type: 'warn', text: 'Pick two different bars to test!' });
      return;
    }
    const res = getInteraction(roles[bar1], roles[bar2], flip1, flip2);
    setLastResult(res);
    setHistory((prev) => [
      { id: Date.now(), pair: `${bar1}${flip1 ? ' (flipped)' : ''} vs ${bar2}${flip2 ? ' (flipped)' : ''}`, ...res },
      ...prev.slice(0, 4),
    ]);
  };

  const allGuessed = guesses.A && guesses.B && guesses.C;
  const score = ['A', 'B', 'C'].filter((k) => guesses[k] === roles[k]).length;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>Bonus Mini-Game · Ch 4: Exploring Magnets</span>
          <h3 style={styles.title}>Mystery Bar Detective (Magnet vs. Iron vs. Brass)</h3>
        </div>
        <button type="button" onClick={newRound} style={styles.resetBtn}>
          <RotateCcw size={14} /> New Round
        </button>
      </div>

      {/* Controls */}
      <div style={styles.controlBox}>
        <label style={styles.label}>
          <HelpCircle size={13} style={{ verticalAlign: 'middle' }} /> Test Two Unmarked Bars Together:
        </label>
        <div style={styles.row}>
          <select value={bar1} onChange={(e) => setBar1(e.target.value)} style={styles.select}>
            {['A', 'B', 'C'].map((b) => (
              <option key={b} value={b}>Bar {b}</option>
            ))}
          </select>
          <button type="button" onClick={() => setFlip1((f) => !f)} style={styles.smallBtn}>
            <FlipHorizontal size={13} /> {flip1 ? 'Flipped' : 'Normal'}
          </button>

          <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748b' }}>vs</span>

          <select value={bar2} onChange={(e) => setBar2(e.target.value)} style={styles.select}>
            {['A', 'B', 'C'].map((b) => (
              <option key={b} value={b}>Bar {b}</option>
            ))}
          </select>
          <button type="button" onClick={() => setFlip2((f) => !f)} style={styles.smallBtn}>
            <FlipHorizontal size={13} /> {flip2 ? 'Flipped' : 'Normal'}
          </button>

          <button type="button" onClick={handleTest} style={styles.primaryBtn}>
            Bring Ends Together
          </button>
        </div>
      </div>

      {/* Animated SVG Test Bench */}
      <div style={styles.stageWrapper}>
        <svg viewBox="0 0 520 130" style={styles.svg}>
          <rect x="0" y="0" width="520" height="130" fill="#f8fafc" rx="10" />
          {/* Left Bar */}
          <g transform={`translate(${lastResult?.type === 'attract' ? 148 : lastResult?.type === 'repel' ? 92 : 122}, 52)`}>
            <rect x="0" y="0" width="108" height="28" rx="5" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
            <text x="54" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
              Bar {bar1}{flip1 ? ' ⇄' : ''}
            </text>
          </g>

          {/* Right Bar */}
          <g transform={`translate(${lastResult?.type === 'attract' ? 264 : lastResult?.type === 'repel' ? 320 : 290}, 52)`}>
            <rect x="0" y="0" width="108" height="28" rx="5" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
            <text x="54" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
              Bar {bar2}{flip2 ? ' ⇄' : ''}
            </text>
          </g>

          {/* Force Indicator */}
          {lastResult?.type === 'attract' && (
            <text x="260" y="34" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#059669">
              →← ATTRACTION!
            </text>
          )}
          {lastResult?.type === 'repel' && (
            <text x="260" y="34" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#dc2626">
              ←→ REPULSION!
            </text>
          )}
          {lastResult?.type === 'none' && (
            <text x="260" y="34" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#64748b">
              NO MAGNETIC FORCE
            </text>
          )}

          <text x="260" y="112" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">
            {lastResult ? lastResult.text : 'Choose two bars and click "Bring Ends Together" to observe.'}
          </text>
        </svg>
      </div>

      {/* Recent Test Log */}
      {history.length > 0 && (
        <div style={styles.logBox}>
          <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
            Test Lab Notes (latest first):
          </div>
          {history.map((item) => (
            <div key={item.id} style={{ fontSize: '11.5px', color: '#334155' }}>
              <strong>{item.pair}:</strong>{' '}
              <span style={{ color: item.type === 'attract' ? '#059669' : '#64748b', fontWeight: 600 }}>
                {item.type === 'attract' ? 'Attracted' : 'No Force'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Submit Guesses */}
      <div style={styles.controlBox}>
        <label style={styles.label}>Identify Each Bar:</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
          {['A', 'B', 'C'].map((k) => {
            const isCorrect = submitted && guesses[k] === roles[k];
            const isWrong = submitted && guesses[k] !== roles[k];
            return (
              <div key={k} style={styles.guessCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '12px' }}>Bar {k}</strong>
                  {isCorrect && <CheckCircle2 size={14} color="#16a34a" />}
                  {isWrong && <XCircle size={14} color="#dc2626" />}
                </div>
                <select
                  value={guesses[k]}
                  onChange={(e) => setGuesses((prev) => ({ ...prev, [k]: e.target.value }))}
                  style={{ ...styles.select, width: '100%' }}
                  disabled={submitted}
                >
                  <option value="">Select identity...</option>
                  {BAR_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
                {submitted && isWrong && (
                  <div style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px' }}>
                    Actually: {BAR_ROLES.find((r) => r.id === roles[k])?.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              disabled={!allGuessed}
              style={{ ...styles.primaryBtn, opacity: allGuessed ? 1 : 0.5 }}
            >
              Check My Answer
            </button>
          ) : (
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: score === 3 ? '#059669' : '#b45309' }}>
              Score: {score}/3 — {score === 3 ? 'Spot on!' : 'Notice: with only 1 magnet and 1 iron bar, attraction tells you which two are magnetic!'}
            </span>
          )}
        </div>
      </div>

      <p style={styles.observationNote}>
        <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
        <span>
          <strong>Key Tip:</strong> With <em>1 magnet, 1 iron bar, and 1 non-magnetic bar</em>, you can spot the non-magnetic bar immediately because it never attracts either of the others. Distinguishing the magnet from the iron bar requires a second known magnet (to test <strong>repulsion</strong>) or suspending the bar freely so it aligns North–South!
        </span>
      </p>
    </div>
  );
}

const styles = {
  container: { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#0f172a' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' },
  badge: { display: 'inline-block', fontSize: '11px', fontWeight: 700, color: '#047857', background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '2px 8px', borderRadius: '999px', marginBottom: '4px' },
  title: { margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' },
  resetBtn: { display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 11px', fontSize: '12px', fontWeight: 600, background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', color: '#334155' },
  controlBox: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px', marginBottom: '10px' },
  label: { display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '7px' },
  row: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' },
  select: { padding: '5px 8px', fontSize: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a' },
  smallBtn: { display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '5px 8px', fontSize: '11.5px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', color: '#334155' },
  primaryBtn: { padding: '6px 12px', fontSize: '12px', fontWeight: 600, borderRadius: '7px', border: '1px solid #0284c7', background: '#e0f2fe', color: '#0369a1', cursor: 'pointer' },
  stageWrapper: { border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', marginBottom: '10px' },
  svg: { width: '100%', maxHeight: '145px', height: 'auto', display: 'block' },
  logBox: { background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 10px', marginBottom: '10px' },
  guessCard: { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px' },
  observationNote: { display: 'flex', alignItems: 'center', gap: '8px', margin: 0, padding: '8px 10px', fontSize: '12px', fontWeight: 500, background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', color: '#065f46' },
};