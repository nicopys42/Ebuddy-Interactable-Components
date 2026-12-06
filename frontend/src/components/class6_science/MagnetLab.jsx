import React, { useState } from 'react';
import { Compass, Sparkles, ShieldAlert, RotateCcw, FlipHorizontal } from 'lucide-react';

const BARRIERS = {
  none: { label: 'Air (No Barrier)', blocksField: false, color: 'transparent' },
  wood: { label: 'Wood Sheet', blocksField: false, color: '#b45309' },
  plastic: { label: 'Plastic Sheet', blocksField: false, color: '#0284c7' },
  glass: { label: 'Glass Sheet', blocksField: false, color: '#38bdf8' },
  iron: { label: 'Iron Plate (Magnetic)', blocksField: true, color: '#475569' },
};

export default function MagnetLab({
  initialTab = 'poles',
  initialDistance = 110,
  initialRightPole = 'S',
  initialTargetType = 'magnet',
  initialBarrier = 'none',
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  // Tab 1: Poles & Mystery Bar (Activity 4.5)
  const [distance, setDistance] = useState(initialDistance); // 30 to 160 px
  const [rightMagnetLeftPole, setRightMagnetLeftPole] = useState(initialRightPole); // 'N' or 'S'
  const [targetType, setTargetType] = useState(initialTargetType); // 'magnet' or 'iron'
  const [targetFlipped, setTargetFlipped] = useState(false);

  // Tab 2: Iron Filings (Activity 4.2)
  const [tapped, setTapped] = useState(false);

  // Tab 3: Compass & Barriers (Activity 4.6 & 4.7)
  const [compassPole, setCompassPole] = useState('N');
  const [barrier, setBarrier] = useState(initialBarrier);

  // Physics calculation for Tab 1 (Magnet A on rolling pencils)
  const targetRightEndPole = targetFlipped ? 'N' : 'S';
  const targetLeftEndPole = targetFlipped ? 'S' : 'N';

  let interaction = 'neutral'; // 'attract', 'repel', 'neutral'
  let targetShiftX = 0;

  if (distance < 105) {
    const strength = (105 - distance) / 75; // 0 to 1
    if (targetType === 'iron') {
      interaction = 'attract';
      targetShiftX = Math.round(strength * 34);
    } else if (targetRightEndPole === rightMagnetLeftPole) {
      interaction = 'repel';
      targetShiftX = -Math.round(strength * 48);
    } else {
      interaction = 'attract';
      targetShiftX = Math.round(strength * 34);
    }
  }

  // Compass needle rotation for Tab 3
  const currentBarrier = BARRIERS[barrier] || BARRIERS.none;
  let needleAngle = 0; // 0 deg = pointing North (up)
  if (!currentBarrier.blocksField) {
    needleAngle = compassPole === 'N' ? 52 : -48;
  }

  function handleReset() {
    setDistance(initialDistance);
    setRightMagnetLeftPole(initialRightPole);
    setTargetType(initialTargetType);
    setTargetFlipped(false);
    setTapped(false);
    setCompassPole('N');
    setBarrier(initialBarrier);
  }

  // Precomputed iron filings positions (clustered near poles when tapped)
  const filings = [
    // Left pole cluster (N)
    { x: 145, y: 88, tx: 142, ty: 102, r: 25 },
    { x: 152, y: 155, tx: 146, ty: 138, r: -30 },
    { x: 130, y: 120, tx: 135, ty: 120, r: 85 },
    { x: 162, y: 95, tx: 156, ty: 105, r: 15 },
    { x: 165, y: 148, tx: 158, ty: 136, r: -20 },
    { x: 135, y: 102, tx: 137, ty: 112, r: 60 },
    { x: 136, y: 140, tx: 138, ty: 130, r: -65 },
    // Middle sparse region
    { x: 255, y: 85, tx: 255, ty: 98, r: 0 },
    { x: 265, y: 156, tx: 265, ty: 143, r: 2 },
    // Right pole cluster (S)
    { x: 375, y: 88, tx: 378, ty: 102, r: -25 },
    { x: 368, y: 155, tx: 374, ty: 138, r: 30 },
    { x: 390, y: 120, tx: 385, ty: 120, r: 95 },
    { x: 358, y: 95, tx: 364, ty: 105, r: -15 },
    { x: 355, y: 148, tx: 362, ty: 136, r: 20 },
    { x: 385, y: 102, tx: 383, ty: 112, r: -60 },
    { x: 384, y: 140, tx: 382, ty: 130, r: 65 },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 4</span>
          <h3 style={styles.title}>Exploring Magnets — Interactive Lab</h3>
        </div>
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
      </div>

      {/* Activity Tabs */}
      <div style={styles.tabRow}>
        <button
          type="button"
          onClick={() => setActiveTab('poles')}
          style={activeTab === 'poles' ? styles.tabActive : styles.tab}
        >
          1. Poles & Mystery Bar (Act. 4.5)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('filings')}
          style={activeTab === 'filings' ? styles.tabActive : styles.tab}
        >
          2. Iron Filings Test (Act. 4.2)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('compass')}
          style={activeTab === 'compass' ? styles.tabActive : styles.tab}
        >
          3. Compass & Barriers (Act. 4.7)
        </button>
      </div>

      {/* TAB 1: ATTRACTION, REPULSION & MYSTERY IRON BAR */}
      {activeTab === 'poles' && (
        <>
          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 220" style={styles.svg}>
              <rect x="0" y="0" width="520" height="220" fill="#f8fafc" rx="10" />
              {/* Table surface */}
              <line x1="30" y1="162" x2="490" y2="162" stroke="#cbd5e1" strokeWidth="2" />

              {/* Rolling Pencils under Object A */}
              {[95, 125, 155, 185, 215].map((px) => (
                <circle
                  key={px}
                  cx={px + targetShiftX}
                  cy="155"
                  r="6"
                  fill="#fde68a"
                  stroke="#d97706"
                  strokeWidth="1.5"
                />
              ))}

              {/* Object A (Magnet A or Mystery Iron Bar on Pencils) */}
              <g transform={`translate(${80 + targetShiftX}, 115)`}>
                {targetType === 'magnet' ? (
                  <>
                    <rect
                      x="0"
                      y="0"
                      width="75"
                      height="34"
                      rx="3"
                      fill={targetLeftEndPole === 'N' ? '#ef4444' : '#3b82f6'}
                    />
                    <rect
                      x="75"
                      y="0"
                      width="75"
                      height="34"
                      rx="3"
                      fill={targetRightEndPole === 'N' ? '#ef4444' : '#3b82f6'}
                    />
                    <text x="37" y="22" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">
                      {targetLeftEndPole}
                    </text>
                    <text x="112" y="22" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">
                      {targetRightEndPole}
                    </text>
                  </>
                ) : (
                  <>
                    <rect x="0" y="0" width="150" height="34" rx="4" fill="#64748b" />
                    <text x="75" y="21" textAnchor="middle" fill="#fff" fontWeight="600" fontSize="12">
                      Mystery Metal Bar (?)
                    </text>
                  </>
                )}
                <text x="75" y="-10" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600">
                  Object A (On Rolling Pencils)
                </text>
              </g>

              {/* Force Indicator Arrows */}
              {interaction !== 'neutral' && (
                <g>
                  <text
                    x="260"
                    y="62"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill={interaction === 'repel' ? '#dc2626' : '#059669'}
                  >
                    {interaction === 'repel'
                      ? '← REPULSION (Like Poles Push Away!) →'
                      : '→ ATTRACTION (Pulls Closer!) ←'}
                  </text>
                </g>
              )}

              {/* Hand-held Magnet B */}
              <g transform={`translate(${230 + distance}, 115)`}>
                <rect
                  x="0"
                  y="0"
                  width="70"
                  height="34"
                  rx="3"
                  fill={rightMagnetLeftPole === 'N' ? '#ef4444' : '#3b82f6'}
                />
                <rect
                  x="70"
                  y="0"
                  width="70"
                  height="34"
                  rx="3"
                  fill={rightMagnetLeftPole === 'N' ? '#3b82f6' : '#ef4444'}
                />
                <text x="35" y="22" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">
                  {rightMagnetLeftPole}
                </text>
                <text x="105" y="22" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">
                  {rightMagnetLeftPole === 'N' ? 'S' : 'N'}
                </text>
                <text x="70" y="-10" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600">
                  Magnet B (Your Hand)
                </text>
              </g>
            </svg>
          </div>

          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>1. Slide Magnet B Closer to Object A</label>
              <input
                type="range"
                min="35"
                max="150"
                value={distance}
                onChange={(e) => setDistance(Number(e.target.value))}
                style={styles.slider}
              />
              <div style={styles.rangeHints}>
                <span>Very Close</span>
                <span>Far Apart</span>
              </div>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>2. Choose Object A & Flip Poles</label>
              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setTargetType('magnet')}
                  style={targetType === 'magnet' ? styles.pillActive : styles.pill}
                >
                  Bar Magnet
                </button>
                <button
                  type="button"
                  onClick={() => setTargetType('iron')}
                  style={targetType === 'iron' ? styles.pillActive : styles.pill}
                >
                  Mystery Iron Bar
                </button>
                {targetType === 'magnet' && (
                  <button
                    type="button"
                    onClick={() => setTargetFlipped((p) => !p)}
                    style={styles.pill}
                  >
                    <FlipHorizontal size={13} /> Flip A
                  </button>
                )}
              </div>
              <div style={styles.btnGroup}>
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>Magnet B Facing Pole:</span>
                <button
                  type="button"
                  onClick={() => setRightMagnetLeftPole('N')}
                  style={rightMagnetLeftPole === 'N' ? styles.pillRed : styles.pill}
                >
                  North (N)
                </button>
                <button
                  type="button"
                  onClick={() => setRightMagnetLeftPole('S')}
                  style={rightMagnetLeftPole === 'S' ? styles.pillBlue : styles.pill}
                >
                  South (S)
                </button>
              </div>
            </div>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              {targetType === 'iron'
                ? 'Notice that BOTH North and South poles of Magnet B attract the Mystery Iron Bar! That proves repulsion is the only sure test to identify a magnet.'
                : 'Like poles (N–N or S–S) push Magnet A away on the rolling pencils; unlike poles (N–S) pull it closer.'}
            </span>
          </p>
        </>
      )}

      {/* TAB 2: IRON FILINGS & POLE STRENGTH */}
      {activeTab === 'filings' && (
        <>
          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 220" style={styles.svg}>
              <rect x="0" y="0" width="520" height="220" fill="#f8fafc" rx="10" />
              {/* Sheet of Paper */}
              <rect x="70" y="35" width="380" height="150" rx="6" fill="#ffffff" stroke="#cbd5e1" />

              {/* Bar Magnet */}
              <rect x="140" y="102" width="120" height="36" rx="3" fill="#ef4444" />
              <rect x="260" y="102" width="120" height="36" rx="3" fill="#3b82f6" />
              <text x="175" y="125" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="15">
                N
              </text>
              <text x="345" y="125" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="15">
                S
              </text>

              {/* Iron Filings */}
              {filings.map((f, idx) => {
                const cx = tapped ? f.tx : f.x;
                const cy = tapped ? f.ty : f.y;
                return (
                  <rect
                    key={idx}
                    x={cx - 6}
                    y={cy - 1.5}
                    width="12"
                    height="3"
                    rx="1"
                    fill="#1e293b"
                    transform={`rotate(${f.r} ${cx} ${cy})`}
                    style={{ transition: 'all 0.45s ease' }}
                  />
                );
              })}
            </svg>
          </div>

          <div style={styles.btnGroup}>
            <button
              type="button"
              onClick={() => setTapped((prev) => !prev)}
              style={styles.primaryActionBtn}
            >
              {tapped ? 'Scatter Iron Filings Again' : 'Tap Paper Gently (Reveal Pole Strength)'}
            </button>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              Maximum iron filings cluster near the two ends (North and South poles) of the bar magnet, while very few stick to the middle.
            </span>
          </p>
        </>
      )}

      {/* TAB 3: COMPASS DEFLECTION THROUGH BARRIERS */}
      {activeTab === 'compass' && (
        <>
          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 220" style={styles.svg}>
              <rect x="0" y="0" width="520" height="220" fill="#f8fafc" rx="10" />

              {/* Bar Magnet on Left */}
              <g transform="translate(65, 93)">
                <rect
                  x="0"
                  y="0"
                  width="65"
                  height="34"
                  rx="3"
                  fill={compassPole === 'N' ? '#3b82f6' : '#ef4444'}
                />
                <rect
                  x="65"
                  y="0"
                  width="65"
                  height="34"
                  rx="3"
                  fill={compassPole === 'N' ? '#ef4444' : '#3b82f6'}
                />
                <text x="32" y="22" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">
                  {compassPole === 'N' ? 'S' : 'N'}
                </text>
                <text x="97" y="22" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">
                  {compassPole}
                </text>
                <text x="65" y="-10" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600">
                  Bar Magnet
                </text>
              </g>

              {/* Barrier Sheet in Middle */}
              {barrier !== 'none' && (
                <g>
                  <rect
                    x="245"
                    y="42"
                    width="14"
                    height="136"
                    rx="3"
                    fill={currentBarrier.color}
                    fillOpacity={barrier === 'glass' ? 0.35 : 0.85}
                    stroke="#334155"
                  />
                  <text x="252" y="32" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                    {currentBarrier.label}
                  </text>
                </g>
              )}

              {/* Magnetic Compass on Right */}
              <g transform="translate(380, 110)">
                <circle cx="0" cy="0" r="52" fill="#ffffff" stroke="#475569" strokeWidth="3" />
                <text x="0" y="-36" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">
                  N
                </text>
                <text x="0" y="43" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">
                  S
                </text>
                <text x="-38" y="4" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">
                  W
                </text>
                <text x="38" y="4" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">
                  E
                </text>

                {/* Rotating Compass Needle */}
                <g transform={`rotate(${needleAngle})`} style={{ transition: 'transform 0.5s ease' }}>
                  <polygon points="0,-32 6,0 -6,0" fill="#ef4444" />
                  <polygon points="0,32 6,0 -6,0" fill="#3b82f6" />
                  <circle cx="0" cy="0" r="4" fill="#1e293b" />
                </g>
                <text x="0" y="68" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                  Magnetic Compass
                </text>
              </g>
            </svg>
          </div>

          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>1. Magnet Pole Facing Compass:</label>
              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setCompassPole('N')}
                  style={compassPole === 'N' ? styles.pillRed : styles.pill}
                >
                  North Pole (Repels Red N-Tip)
                </button>
                <button
                  type="button"
                  onClick={() => setCompassPole('S')}
                  style={compassPole === 'S' ? styles.pillBlue : styles.pill}
                >
                  South Pole (Attracts Red N-Tip)
                </button>
              </div>
            </div>

            <div style={styles.controlBox}>
              <label style={styles.label}>2. Place Material Between Magnet & Compass:</label>
              <div style={styles.btnGroup}>
                {Object.entries(BARRIERS).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBarrier(key)}
                    style={barrier === key ? styles.pillActive : styles.pill}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p style={styles.observationNote}>
            <Compass size={15} style={{ flexShrink: 0, color: '#0284c7' }} />
            <span>
              {currentBarrier.blocksField
                ? 'An iron plate is a magnetic material that shields/redirects the magnetic field, so the compass needle returns to Earth’s North–South alignment.'
                : 'Non-magnetic materials (wood, plastic, glass) do not block magnetic force—the compass needle still deflects!'}
            </span>
          </p>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '14px',
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    color: '#1e293b',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
  },
  badge: {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: '600',
    color: '#047857',
    background: '#ecfdf5',
    padding: '3px 8px',
    borderRadius: '999px',
    marginBottom: '4px',
  },
  title: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '700',
    color: '#0f172a',
  },
  resetBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 10px',
    fontSize: '12px',
    fontWeight: '500',
    color: '#475569',
    background: '#f8fafc',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  tabRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '10px',
  },
  tab: {
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: '500',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    background: '#f8fafc',
    color: '#475569',
    cursor: 'pointer',
  },
  tabActive: {
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: '600',
    borderRadius: '8px',
    border: '1px solid #10b981',
    background: '#ecfdf5',
    color: '#065f46',
    cursor: 'pointer',
  },
  stageWrapper: {
    width: '100%',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    overflow: 'hidden',
  },
  svg: {
    width: '100%',
    height: 'auto',
    display: 'block',
  },
  controlsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '12px',
  },
  controlBox: {
    background: '#f8fafc',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '12.5px',
    fontWeight: '600',
    color: '#334155',
  },
  slider: {
    width: '100%',
    accentColor: '#10b981',
    cursor: 'pointer',
  },
  rangeHints: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11px',
    color: '#64748b',
  },
  btnGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '6px',
  },
  pill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '5px 10px',
    fontSize: '12px',
    borderRadius: '7px',
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#334155',
    cursor: 'pointer',
  },
  pillActive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: '600',
    borderRadius: '7px',
    border: '1px solid #10b981',
    background: '#ecfdf5',
    color: '#065f46',
    cursor: 'pointer',
  },
  pillRed: {
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: '600',
    borderRadius: '7px',
    border: '1px solid #ef4444',
    background: '#fef2f2',
    color: '#b91c1c',
    cursor: 'pointer',
  },
  pillBlue: {
    padding: '5px 10px',
    fontSize: '12px',
    fontWeight: '600',
    borderRadius: '7px',
    border: '1px solid #3b82f6',
    background: '#eff6ff',
    color: '#1d4ed8',
    cursor: 'pointer',
  },
  primaryActionBtn: {
    padding: '8px 14px',
    fontSize: '12.5px',
    fontWeight: '600',
    borderRadius: '8px',
    border: '1px solid #10b981',
    background: '#10b981',
    color: '#ffffff',
    cursor: 'pointer',
  },
  observationNote: {
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12.5px',
    color: '#334155',
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    padding: '9px 12px',
    borderRadius: '8px',
  },
};