import React, { useState, useCallback } from 'react';
import { RotateCcw, Sparkles, Eye, CheckCircle2, XCircle, Ruler } from 'lucide-react';

function generateRound() {
  // Random broken start mark between 1.0 and 4.5 cm (in 0.5 cm steps)
  const startCm = (Math.floor(Math.random() * 8) + 2) * 0.5;
  // Random object length between 3.0 and 7.5 cm (in 0.5 cm steps)
  const lengthCm = (Math.floor(Math.random() * 10) + 6) * 0.5;
  return {
    startCm,
    endCm: startCm + lengthCm,
    trueLength: lengthCm,
  };
}

export default function ParallaxScaleGame() {
  const [round, setRound] = useState(() => generateRound());
  // Eye angle offset: -2 (too far left), 0 (directly above = correct), +2 (too far right)
  const [eyeOffset, setEyeOffset] = useState(-2);
  const [userAnswer, setUserAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const newRound = useCallback(() => {
    setRound(generateRound());
    setEyeOffset([-2, -1, 1, 2][Math.floor(Math.random() * 4)]);
    setUserAnswer('');
    setSubmitted(false);
  }, []);

  // Scale mapping: 0 cm -> x=45, 13 cm -> x=475 (approx 33 px per cm)
  const pxPerCm = 32;
  const cmToX = (cm) => 52 + cm * pxPerCm;

  const isAligned = eyeOffset === 0;
  // Apparent reading distortion caused by viewing from an angle
  const apparentStart = +(round.startCm + eyeOffset * 0.35).toFixed(1);
  const apparentEnd = +(round.endCm + eyeOffset * 0.35).toFixed(1);

  const parsedAns = parseFloat(userAnswer);
  const isCorrect =
    submitted && !Number.isNaN(parsedAns) && Math.abs(parsedAns - round.trueLength) < 0.05;

  const eyeX = cmToX(round.endCm) + eyeOffset * 48;
  const objectEndX = cmToX(round.endCm);
  const sightTargetX = cmToX(apparentEnd);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>Bonus Mini-Game · Ch 5: Length &amp; Motion</span>
          <h3 style={styles.title}>Parallax Error &amp; Broken-Scale Challenge</h3>
        </div>
        <button type="button" onClick={newRound} style={styles.resetBtn}>
          <RotateCcw size={14} /> New Object
        </button>
      </div>

      {/* Step 1: Align Eye Directly Above */}
      <div style={styles.controlBox}>
        <label style={styles.label}>
          <Eye size={13} style={{ verticalAlign: 'middle' }} /> 1. Slide your eye directly above the mark to avoid parallax error:
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11.5px', color: '#64748b' }}>Left Angle</span>
          <input
            type="range"
            min="-2"
            max="2"
            step="1"
            value={eyeOffset}
            onChange={(e) => setEyeOffset(Number(e.target.value))}
            style={{ flex: 1, minWidth: '140px', accentColor: isAligned ? '#10b981' : '#f59e0b' }}
          />
          <span style={{ fontSize: '11.5px', color: '#64748b' }}>Right Angle</span>
          <span
            style={{
              fontSize: '11.5px',
              fontWeight: 700,
              padding: '3px 9px',
              borderRadius: '999px',
              background: isAligned ? '#ecfdf5' : '#fef3c7',
              color: isAligned ? '#065f46' : '#92400e',
            }}
          >
            {isAligned ? 'Eye Straight Above ✓' : 'Viewing at an Angle (Error!)'}
          </span>
        </div>
      </div>

      {/* Animated SVG Broken Ruler Stage */}
      <div style={styles.stageWrapper}>
        <svg viewBox="0 0 520 155" style={styles.svg}>
          <rect x="0" y="0" width="520" height="155" fill="#f8fafc" rx="10" />

          {/* Line of Sight from Eye to Ruler */}
          <line
            x1={eyeX}
            y1="26"
            x2={sightTargetX}
            y2="96"
            stroke={isAligned ? '#10b981' : '#ef4444'}
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          {/* Eye Icon */}
          <g transform={`translate(${eyeX}, 22)`}>
            <ellipse cx="0" cy="0" rx="14" ry="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="0" cy="0" r="4" fill={isAligned ? '#10b981' : '#ef4444'} />
          </g>

          {/* Wooden Pencil / Block Being Measured */}
          <rect
            x={cmToX(round.startCm)}
            y="64"
            width={round.trueLength * pxPerCm}
            height="22"
            rx="4"
            fill="#f59e0b"
            stroke="#b45309"
            strokeWidth="1.5"
          />
          <text
            x={cmToX(round.startCm + round.trueLength / 2)}
            y="79"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#ffffff"
          >
            Mystery Block
          </text>

          {/* Broken Wooden Ruler (Starts from broken jagged edge) */}
          <path
            d="M 56 96 L 485 96 L 485 128 L 56 128 L 62 117 L 54 107 Z"
            fill="#fef08a"
            stroke="#ca8a04"
            strokeWidth="1.5"
          />
          {/* Broken Zero Warning Label */}
          <text x="32" y="114" textAnchor="middle" fontSize="9" fontWeight="700" fill="#dc2626">
            0 cm
          </text>
          <text x="32" y="125" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#dc2626">
            broken!
          </text>

          {/* Ruler Ticks (1 cm to 13 cm) */}
          {Array.from({ length: 13 }).map((_, idx) => {
            const cm = idx + 1;
            const x = cmToX(cm);
            return (
              <g key={cm}>
                <line x1={x} y1="96" x2={x} y2="110" stroke="#713f12" strokeWidth="1.5" />
                <text x={x} y="122" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#713f12">
                  {cm}
                </text>
              </g>
            );
          })}

          {/* Highlighted End Markers */}
          <circle cx={cmToX(round.startCm)} cy="96" r="3.5" fill="#0284c7" />
          <circle cx={objectEndX} cy="96" r="3.5" fill={isAligned ? '#10b981' : '#ef4444'} />

          <text x="260" y="146" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
            Start Reading: {round.startCm.toFixed(1)} cm &nbsp;|&nbsp; Right-End Reading:{' '}
            <tspan fill={isAligned ? '#059669' : '#dc2626'}>
              {apparentEnd.toFixed(1)} cm {isAligned ? '(True)' : '(Distorted by angle!)'}
            </tspan>
          </text>
        </svg>
      </div>

      {/* Step 2: Calculate True Length */}
      <div style={styles.controlBox}>
        <label style={styles.label}>
          <Ruler size={13} style={{ verticalAlign: 'middle' }} /> 2. Calculate the true length of the block (End Reading − Start Reading):
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <input
            type="number"
            step="0.5"
            placeholder="e.g. 5.5"
            value={userAnswer}
            onChange={(e) => {
              setUserAnswer(e.target.value);
              setSubmitted(false);
            }}
            style={styles.input}
          />
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>cm</span>
          <button
            type="button"
            onClick={() => setSubmitted(true)}
            disabled={!userAnswer}
            style={{ ...styles.primaryBtn, opacity: userAnswer ? 1 : 0.5 }}
          >
            Check Answer
          </button>

          {submitted && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '12px',
                fontWeight: 700,
                color: isCorrect ? '#059669' : '#dc2626',
              }}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 size={15} /> Correct! ({round.endCm.toFixed(1)} − {round.startCm.toFixed(1)} = {round.trueLength.toFixed(1)} cm)
                </>
              ) : (
                <>
                  <XCircle size={15} /> Not quite! {isAligned ? `Try ${round.endCm.toFixed(1)} − ${round.startCm.toFixed(1)} cm.` : 'First slide your eye straight above (0 offset)!'}
                </>
              )}
            </span>
          )}
        </div>
      </div>

      <p style={styles.observationNote}>
        <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
        <span>
          <strong>Textbook Tip:</strong> Always keep your eye vertically above the point where the measurement is taken, and if the zero mark of a scale is damaged, subtract the <em>initial mark</em> from the <em>final mark</em>.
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
  stageWrapper: { border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', marginBottom: '10px' },
  svg: { width: '100%', maxHeight: '165px', height: 'auto', display: 'block' },
  input: { width: '90px', padding: '6px 8px', fontSize: '12.5px', borderRadius: '7px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a' },
  primaryBtn: { padding: '6px 12px', fontSize: '12px', fontWeight: 600, borderRadius: '7px', border: '1px solid #0284c7', background: '#e0f2fe', color: '#0369a1', cursor: 'pointer' },
  observationNote: { display: 'flex', alignItems: 'center', gap: '8px', margin: 0, padding: '8px 10px', fontSize: '12px', fontWeight: 500, background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', color: '#065f46' },
};