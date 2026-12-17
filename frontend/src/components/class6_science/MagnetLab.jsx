import React, { useState } from 'react';
import {
  Compass,
  Sparkles,
  RotateCcw,
  FlipHorizontal,
  Scissors,
  ShieldCheck,
  Wand2,
} from 'lucide-react';
import MagnetMysteryGame from './MagnetMysteryGame.jsx';

// Section 4.1: Everyday objects for Magnetic vs Non-magnetic test
const TEST_OBJECTS = [
  { id: 'nail', name: 'Iron Nail', material: 'Iron', magnetic: true },
  { id: 'pencil', name: 'Wooden Pencil', material: 'Wood', magnetic: false },
  { id: 'eraser', name: 'Rubber Eraser', material: 'Rubber', magnetic: false },
  { id: 'clip', name: 'Steel Paper Clip', material: 'Steel (Iron alloy)', magnetic: true },
  { id: 'ruler', name: 'Plastic Scale', material: 'Plastic', magnetic: false },
  { id: 'coin', name: 'Nickel-Cobalt Coin', material: 'Nickel / Cobalt', magnetic: true },
  { id: 'glass', name: 'Glass Marble', material: 'Glass', magnetic: false },
];

// Section 4.4 (Activity 4.7): Barriers between magnet and compass
const BARRIERS = {
  none: { label: 'Air (None)', blocksField: false, color: 'transparent' },
  wood: { label: 'Wood', blocksField: false, color: '#b45309' },
  cardboard: { label: 'Cardboard', blocksField: false, color: '#d97706' },
  plastic: { label: 'Plastic', blocksField: false, color: '#0284c7' },
  glass: { label: 'Glass', blocksField: false, color: '#38bdf8' },
  iron: { label: 'Iron Plate', blocksField: true, color: '#475569' },
};

export default function MagnetLab({
  initialSection = '4.1',
  activeSection,
  onSectionChange,
  // 4.1 Optional voice-control props
  activeObjId: externalObjId,
  onObjChange,
  // 4.2 Optional voice-control props
  tappedFilings: externalTappedFilings,
  onTappedFilingsChange,
  brokenPieces: externalBrokenPieces,
  onBrokenPiecesChange,
  // 4.3 Optional voice-control props
  suspendedType: externalSuspendedType,
  onSuspendedTypeChange,
  spinAngle: externalSpinAngle,
  onSpinAngleChange,
  strokeCount: externalStrokeCount,
  onStrokeCountChange,
  // 4.4 Optional voice-control props
  initialDistance = 110,
  distance: externalDistance,
  onDistanceChange,
  initialRightPole = 'S',
  rightPole: externalRightPole,
  onRightPoleChange,
  initialTargetType = 'magnet',
  targetType: externalTargetType,
  onTargetTypeChange,
  targetFlipped: externalTargetFlipped,
  onTargetFlippedChange,
  compassPole: externalCompassPole,
  onCompassPoleChange,
  initialBarrier = 'none',
  barrier: externalBarrier,
  onBarrierChange,
  // 4.5 Optional voice-control props
  carFacingSamePole: externalCarFacingSamePole,
  onCarFacingSamePoleChange,
  storageWood: externalStorageWood,
  onStorageWoodChange,
  storageKeepers: externalStorageKeepers,
  onStorageKeepersChange,
  storageUnlikeAligned: externalStorageUnlikeAligned,
  onStorageUnlikeAlignedChange,
} = {}) {
  const [internalSection, setInternalSection] = useState(initialSection);
  const section = activeSection ?? internalSection;
  const setSection = (next) => {
    setInternalSection(next);
    if (onSectionChange) onSectionChange(next);
  };

  // 4.1 Magnetic & Non-magnetic Materials
  const [testedIds, setTestedIds] = useState(['nail', 'pencil']);
  const [internalObjId, setInternalObjId] = useState('nail');
  const activeObjId = externalObjId ?? internalObjId;
  const setActiveObjId = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(activeObjId) : valOrFn;
    setInternalObjId(next);
    if (onObjChange) onObjChange(next);
  };

  // 4.2 Poles & Breaking a Magnet
  const [internalTappedFilings, setInternalTappedFilings] = useState(false);
  const tappedFilings = externalTappedFilings ?? internalTappedFilings;
  const setTappedFilings = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(tappedFilings) : valOrFn;
    setInternalTappedFilings(next);
    if (onTappedFilingsChange) onTappedFilingsChange(next);
  };

  const [internalBrokenPieces, setInternalBrokenPieces] = useState(1); // 1, 2, or 4
  const brokenPieces = externalBrokenPieces ?? internalBrokenPieces;
  const setBrokenPieces = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(brokenPieces) : valOrFn;
    setInternalBrokenPieces(next);
    if (onBrokenPiecesChange) onBrokenPiecesChange(next);
  };

  // 4.3 Finding Directions & DIY Compass (Activities 4.3 & 4.4)
  const [internalSuspendedType, setInternalSuspendedType] = useState('magnet'); // 'magnet' or 'iron'
  const suspendedType = externalSuspendedType ?? internalSuspendedType;
  const setSuspendedType = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(suspendedType) : valOrFn;
    setInternalSuspendedType(next);
    if (onSuspendedTypeChange) onSuspendedTypeChange(next);
  };

  const [internalSpinAngle, setInternalSpinAngle] = useState(0);
  const spinAngle = externalSpinAngle ?? internalSpinAngle;
  const setSpinAngle = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(spinAngle) : valOrFn;
    setInternalSpinAngle(next);
    if (onSpinAngleChange) onSpinAngleChange(next);
  };

  const [internalStrokeCount, setInternalStrokeCount] = useState(0); // 0 to 30 strokes
  const strokeCount = externalStrokeCount ?? internalStrokeCount;
  const setStrokeCount = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(strokeCount) : valOrFn;
    setInternalStrokeCount(next);
    if (onStrokeCountChange) onStrokeCountChange(next);
  };

  // 4.4 Attraction, Repulsion & Compass Barriers (Activities 4.5, 4.6, 4.7)
  const [internalDistance, setInternalDistance] = useState(initialDistance);
  const distance = externalDistance ?? internalDistance;
  const setDistance = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(distance) : valOrFn;
    setInternalDistance(next);
    if (onDistanceChange) onDistanceChange(next);
  };

  const [internalRightMagnetLeftPole, setInternalRightMagnetLeftPole] = useState(initialRightPole);
  const rightMagnetLeftPole = externalRightPole ?? internalRightMagnetLeftPole;
  const setRightMagnetLeftPole = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(rightMagnetLeftPole) : valOrFn;
    setInternalRightMagnetLeftPole(next);
    if (onRightPoleChange) onRightPoleChange(next);
  };

  const [internalTargetType, setInternalTargetType] = useState(initialTargetType);
  const targetType = externalTargetType ?? internalTargetType;
  const setTargetType = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(targetType) : valOrFn;
    setInternalTargetType(next);
    if (onTargetTypeChange) onTargetTypeChange(next);
  };

  const [internalTargetFlipped, setInternalTargetFlipped] = useState(false);
  const targetFlipped = externalTargetFlipped ?? internalTargetFlipped;
  const setTargetFlipped = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(targetFlipped) : valOrFn;
    setInternalTargetFlipped(next);
    if (onTargetFlippedChange) onTargetFlippedChange(next);
  };

  const [internalCompassPole, setInternalCompassPole] = useState('N');
  const compassPole = externalCompassPole ?? internalCompassPole;
  const setCompassPole = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(compassPole) : valOrFn;
    setInternalCompassPole(next);
    if (onCompassPoleChange) onCompassPoleChange(next);
  };

  const [internalBarrier, setInternalBarrier] = useState(initialBarrier);
  const barrier = externalBarrier ?? internalBarrier;
  const setBarrier = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(barrier) : valOrFn;
    setInternalBarrier(next);
    if (onBarrierChange) onBarrierChange(next);
  };

  // 4.5 Fun with Magnets & Safe Storage
  const [internalCarFacingSamePole, setInternalCarFacingSamePole] = useState(true);
  const carFacingSamePole = externalCarFacingSamePole ?? internalCarFacingSamePole;
  const setCarFacingSamePole = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(carFacingSamePole) : valOrFn;
    setInternalCarFacingSamePole(next);
    if (onCarFacingSamePoleChange) onCarFacingSamePoleChange(next);
  };

  const [internalStorageWood, setInternalStorageWood] = useState(false);
  const storageWood = externalStorageWood ?? internalStorageWood;
  const setStorageWood = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(storageWood) : valOrFn;
    setInternalStorageWood(next);
    if (onStorageWoodChange) onStorageWoodChange(next);
  };

  const [internalStorageKeepers, setInternalStorageKeepers] = useState(false);
  const storageKeepers = externalStorageKeepers ?? internalStorageKeepers;
  const setStorageKeepers = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(storageKeepers) : valOrFn;
    setInternalStorageKeepers(next);
    if (onStorageKeepersChange) onStorageKeepersChange(next);
  };

  const [internalStorageUnlikeAligned, setInternalStorageUnlikeAligned] = useState(true);
  const storageUnlikeAligned = externalStorageUnlikeAligned ?? internalStorageUnlikeAligned;
  const setStorageUnlikeAligned = (valOrFn) => {
    const next = typeof valOrFn === 'function' ? valOrFn(storageUnlikeAligned) : valOrFn;
    setInternalStorageUnlikeAligned(next);
    if (onStorageUnlikeAlignedChange) onStorageUnlikeAlignedChange(next);
  };

  function handleTestObject(id) {
    setActiveObjId(id);
    if (!testedIds.includes(id)) {
      setTestedIds((prev) => [...prev, id]);
    }
  }

  function handleSpinSuspended() {
    if (suspendedType === 'magnet') {
      // Settles back along North-South (0 deg) after a full spin
      setSpinAngle((prev) => prev + 360);
    } else {
      // Plain iron bar stops at arbitrary angles
      const randomAngles = [42, 118, 205, 290, 75];
      const next = randomAngles[Math.floor(Math.random() * randomAngles.length)];
      setSpinAngle(next);
    }
  }

  function handleResetAll() {
    setTestedIds(['nail', 'pencil']);
    setActiveObjId('nail');
    setTappedFilings(false);
    setBrokenPieces(1);
    setSuspendedType('magnet');
    setSpinAngle(0);
    setStrokeCount(0);
    setDistance(initialDistance);
    setRightMagnetLeftPole(initialRightPole);
    setTargetType(initialTargetType);
    setTargetFlipped(false);
    setCompassPole('N');
    setBarrier(initialBarrier);
    setCarFacingSamePole(true);
    setStorageWood(false);
    setStorageKeepers(false);
    setStorageUnlikeAligned(true);
  }

  // Derived values for 4.1
  const activeObj = TEST_OBJECTS.find((o) => o.id === activeObjId) || TEST_OBJECTS[0];

  // Derived values for 4.4
  const targetRightEndPole = targetFlipped ? 'N' : 'S';
  const targetLeftEndPole = targetFlipped ? 'S' : 'N';
  let interaction = 'neutral';
  let targetShiftX = 0;

  if (distance < 105) {
    const strength = (105 - distance) / 75;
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

  const currentBarrier = BARRIERS[barrier] || BARRIERS.none;
  const needleAngle = currentBarrier.blocksField ? 0 : compassPole === 'N' ? 52 : -48;

  // Derived values for 4.2 iron filings
  const filings = [
    { x: 145, y: 62, tx: 142, ty: 76, r: 25 },
    { x: 152, y: 128, tx: 146, ty: 112, r: -30 },
    { x: 130, y: 94, tx: 135, ty: 94, r: 85 },
    { x: 162, y: 68, tx: 156, ty: 78, r: 15 },
    { x: 165, y: 122, tx: 158, ty: 110, r: -20 },
    { x: 255, y: 60, tx: 255, ty: 72, r: 0 },
    { x: 265, y: 130, tx: 265, ty: 116, r: 2 },
    { x: 375, y: 62, tx: 378, ty: 76, r: -25 },
    { x: 368, y: 128, tx: 374, ty: 112, r: 30 },
    { x: 390, y: 94, tx: 385, ty: 94, r: 95 },
    { x: 358, y: 68, tx: 364, ty: 78, r: -15 },
    { x: 355, y: 122, tx: 362, ty: 110, r: 20 },
  ];

  const isNeedleMagnetized = strokeCount >= 30;
  const isStorageSafe = storageUnlikeAligned && storageWood && storageKeepers;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <span style={styles.badge}>NCERT Class 6 Curiosity · Chapter 4 (Complete)</span>
          <h3 style={styles.title}>Exploring Magnets — Interactive Lab</h3>
        </div>
        <button type="button" onClick={handleResetAll} style={styles.resetBtn}>
          <RotateCcw size={14} />
          <span>Reset Lab</span>
        </button>
      </div>

      {/* Complete Chapter 4 Section Navigation */}
      <div style={styles.tabRow}>
        {[
          { id: '4.1', label: '4.1 Magnetic Materials' },
          { id: '4.2', label: '4.2 Poles & Splitting' },
          { id: '4.3', label: '4.3 Directions & Compass' },
          { id: '4.4', label: '4.4 Attract / Repel & Barriers' },
          { id: '4.5', label: '4.5 Magnet Toys & Storage' },
          { id: 'bonus', label: 'Bonus: Mystery Bars' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            style={section === tab.id ? styles.tabActive : styles.tab}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ==================== SECTION 4.1: MAGNETIC & NON-MAGNETIC MATERIALS ==================== */}
      {section === '4.1' && (
        <>
          <div style={styles.controlBox}>
            <label style={styles.label}>Click an everyday object to test it near the magnet (Activity 4.1):</label>
            <div style={styles.btnGroup}>
              {TEST_OBJECTS.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => handleTestObject(obj.id)}
                  style={activeObjId === obj.id ? styles.pillActive : styles.pill}
                >
                  {obj.name}
                </button>
              ))}
            </div>
          </div>
          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 185" style={styles.svg}>
              <rect x="0" y="0" width="520" height="185" fill="#f8fafc" rx="10" />
              {/* U-shaped / Bar Magnet on Left */}
              <g transform="translate(65, 68)">
                <rect x="0" y="0" width="65" height="44" rx="4" fill="#ef4444" />
                <rect x="65" y="0" width="65" height="44" rx="4" fill="#3b82f6" />
                <text x="32" y="27" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="15">
                  N
                </text>
                <text x="97" y="27" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="15">
                  S
                </text>
                <text x="65" y="-12" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600">
                  Bar Magnet
                </text>
              </g>

              {/* Magnetic Field Pull Lines when magnetic */}
              {activeObj.magnetic && (
                <g stroke="#10b981" strokeWidth="2" strokeDasharray="4 4">
                  <line x1="200" y1="80" x2="232" y2="80" />
                  <line x1="200" y1="100" x2="232" y2="100" />
                </g>
              )}

              {/* Tested Object (Snaps to x=235 if magnetic, stays at x=350 if non-magnetic) */}
              <g
                transform={`translate(${activeObj.magnetic ? 235 : 350}, 66)`}
                style={{ transition: 'transform 0.4s ease' }}
              >
                <rect
                  x="0"
                  y="0"
                  width="125"
                  height="48"
                  rx="8"
                  fill={activeObj.magnetic ? '#ecfdf5' : '#ffffff'}
                  stroke={activeObj.magnetic ? '#10b981' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="62" y="22" textAnchor="middle" fill="#0f172a" fontWeight="700" fontSize="12">
                  {activeObj.name}
                </text>
                <text x="62" y="38" textAnchor="middle" fill="#64748b" fontSize="10.5">
                  ({activeObj.material})
                </text>
              </g>

              <text
                x="260"
                y="156"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="700"
                fill={activeObj.magnetic ? '#059669' : '#64748b'}
              >
                {activeObj.magnetic
                  ? `ATTRACTED! ${activeObj.name} sticks to the magnet (Magnetic Material).`
                  : `NO ATTRACTION! ${activeObj.name} stays put (Non-magnetic Material).`}
              </text>
            </svg>
          </div>

          {/* Live Observation Table 4.1 */}
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Object</th>
                  <th style={styles.th}>Material</th>
                  <th style={styles.th}>Attracted?</th>
                  <th style={styles.th}>Classification</th>
                </tr>
              </thead>
              <tbody>
                {TEST_OBJECTS.filter((o) => testedIds.includes(o.id)).map((o) => (
                  <tr key={o.id}>
                    <td style={styles.td}>{o.name}</td>
                    <td style={styles.td}>{o.material}</td>
                    <td style={styles.td}>{o.magnetic ? 'Yes' : 'No'}</td>
                    <td style={styles.td}>
                      <span style={o.magnetic ? styles.tagGreen : styles.tagGray}>
                        {o.magnetic ? 'Magnetic (Iron/Nickel/Cobalt)' : 'Non-magnetic'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ==================== SECTION 4.2: POLES OF A MAGNET & SPLITTING ==================== */}
      {section === '4.2' && (
        <>
          <div style={styles.btnGroup}>
            <button
              type="button"
              onClick={() => setTappedFilings((prev) => !prev)}
              style={styles.primaryActionBtn}
            >
              {tappedFilings ? 'Scatter Iron Filings' : 'Tap Paper (Activity 4.2)'}
            </button>
            <button
              type="button"
              onClick={() => setBrokenPieces((p) => (p === 1 ? 2 : p === 2 ? 4 : 1))}
              style={styles.pillActive}
            >
              <Scissors size={14} />
              {brokenPieces === 1
                ? 'Break Magnet in Half'
                : brokenPieces === 2
                ? 'Break Into 4 Pieces'
                : 'Restore Whole Magnet'}
            </button>
          </div>
          <div style={styles.stageWrapper}>
            <svg viewBox="0 0 520 230" style={styles.svg}>
              <rect x="0" y="0" width="520" height="230" fill="#f8fafc" rx="10" />
              {/* Top Half: Iron Filings Experiment (Activity 4.2) */}
              <rect x="70" y="45" width="380" height="98" rx="6" fill="#ffffff" stroke="#cbd5e1" />
              <rect x="140" y="78" width="120" height="32" rx="3" fill="#ef4444" />
              <rect x="260" y="78" width="120" height="32" rx="3" fill="#3b82f6" />
              <text x="175" y="99" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">
                N
              </text>
              <text x="345" y="99" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">
                S
              </text>
              {filings.map((f, idx) => {
                const cx = tappedFilings ? f.tx : f.x;
                const cy = tappedFilings ? f.ty : f.y;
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

              {/* Bottom Half: Breaking a Magnet into Pieces (Poles Always Exist in Pairs) */}
              <text x="260" y="166" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#334155">
                Breaking a Magnet ({brokenPieces} {brokenPieces === 1 ? 'Whole Magnet' : 'Pieces'} — Every Piece Has Both N & S Poles!)
              </text>
              {Array.from({ length: brokenPieces }).map((_, idx) => {
                const totalWidth = 340;
                const gap = 14;
                const pieceW = (totalWidth - gap * (brokenPieces - 1)) / brokenPieces;
                const startX = 90 + idx * (pieceW + gap);
                return (
                  <g key={idx} transform={`translate(${startX}, 178)`}>
                    <rect x="0" y="0" width={pieceW / 2} height="28" rx="2" fill="#ef4444" />
                    <rect x={pieceW / 2} y="0" width={pieceW / 2} height="28" rx="2" fill="#3b82f6" />
                    <text x={pieceW * 0.25} y="19" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="12">
                      N
                    </text>
                    <text x={pieceW * 0.75} y="19" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="12">
                      S
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              1) Iron filings stick mostly at the two ends (poles). 2) A single North or South pole can never exist—breaking a magnet creates smaller complete magnets, each with its own N and S poles!
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 4.3: FINDING DIRECTIONS & DIY COMPASS ==================== */}
      {section === '4.3' && (
        <>
          <div style={styles.controlsGrid}>
            {/* Left Card: Activity 4.3 Freely Suspended Magnet vs Iron Bar */}
            <div style={styles.controlBox}>
              <label style={styles.label}>Activity 4.3: Freely Suspended Bar</label>
              <svg viewBox="0 0 240 165" style={styles.svg}>
                <rect x="0" y="0" width="240" height="165" fill="#ffffff" rx="8" stroke="#e2e8f0" />
                <text x="120" y="18" textAnchor="middle" fontSize="11" fontWeight="700" fill="#dc2626">
                  NORTH (Geographic)
                </text>
                <text x="120" y="156" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563eb">
                  SOUTH (Geographic)
                </text>
                <line x1="120" y1="24" x2="120" y2="142" stroke="#cbd5e1" strokeDasharray="4 3" />

                <g
                  transform={`translate(120, 84) rotate(${spinAngle})`}
                  style={{ transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)' }}
                >
                  {suspendedType === 'magnet' ? (
                    <>
                      <rect x="-14" y="-44" width="28" height="44" rx="3" fill="#ef4444" />
                      <rect x="-14" y="0" width="28" height="44" rx="3" fill="#3b82f6" />
                      <text x="0" y="-18" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="13">
                        N
                      </text>
                      <text x="0" y="26" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="13">
                        S
                      </text>
                    </>
                  ) : (
                    <>
                      <rect x="-14" y="-44" width="28" height="88" rx="3" fill="#64748b" />
                      <text x="0" y="4" textAnchor="middle" fill="#fff" fontWeight="600" fontSize="10">
                        Iron Bar
                      </text>
                    </>
                  )}
                  <circle cx="0" cy="0" r="4" fill="#fbbf24" stroke="#1e293b" />
                </g>
              </svg>

              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => {
                    setSuspendedType('magnet');
                    setSpinAngle(0);
                  }}
                  style={suspendedType === 'magnet' ? styles.pillActive : styles.pill}
                >
                  Bar Magnet
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSuspendedType('iron');
                    setSpinAngle(55);
                  }}
                  style={suspendedType === 'iron' ? styles.pillActive : styles.pill}
                >
                  Plain Iron Bar
                </button>
                <button type="button" onClick={handleSpinSuspended} style={styles.primaryActionBtn}>
                  Rotate & Release
                </button>
              </div>
            </div>

            {/* Right Card: Activity 4.4 Make Your Own Compass (Matsya-Yantra) */}
            <div style={styles.controlBox}>
              <label style={styles.label}>Activity 4.4: Magnetize Needle & Float on Cork</label>
              <svg viewBox="0 0 240 165" style={styles.svg}>
                <rect x="0" y="0" width="240" height="165" fill="#ffffff" rx="8" stroke="#e2e8f0" />
                {/* Water Bowl */}
                <circle cx="120" cy="84" r="56" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
                {/* Floating Cork */}
                <circle cx="120" cy="84" r="22" fill="#d97706" />
                {/* Sewing Needle */}
                <g
                  transform={`translate(120, 84) rotate(${isNeedleMagnetized ? 0 : 65})`}
                  style={{ transition: 'transform 0.7s ease' }}
                >
                  <line x1="-42" y1="0" x2="42" y2="0" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
                  {isNeedleMagnetized && (
                    <circle cx="0" cy="-34" r="4" fill="#ef4444" />
                  )}
                  <polygon points="0,-46 5,-34 -5,-34" fill={isNeedleMagnetized ? '#ef4444' : '#64748b'} />
                </g>
                <text x="120" y="18" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
                  Strokes along one direction: {strokeCount} / 30
                </text>
                <text x="120" y="156" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={isNeedleMagnetized ? '#059669' : '#64748b'}>
                  {isNeedleMagnetized
                    ? 'Magnetized! Points North–South (Matsya-Yantra)'
                    : 'Unmagnetized needle points randomly'}
                </text>
              </svg>

              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setStrokeCount((c) => Math.min(30, c + 10))}
                  style={styles.primaryActionBtn}
                  disabled={isNeedleMagnetized}
                >
                  <Wand2 size={13} />
                  {isNeedleMagnetized ? 'Needle Magnetized!' : 'Stroke Needle (+10 times)'}
                </button>
                <button type="button" onClick={() => setStrokeCount(0)} style={styles.pill}>
                  Reset Needle
                </button>
              </div>
            </div>
          </div>

          <p style={styles.observationNote}>
            <Compass size={15} style={{ flexShrink: 0, color: '#0284c7' }} />
            <span>
              A freely suspended magnet always settles along the Earth’s North–South direction because Earth itself acts like a giant magnet. Stroking an iron needle 30–40 times in one direction turns it into a compass needle!
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 4.4: ATTRACTION, REPULSION & BARRIERS ==================== */}
      {section === '4.4' && (
        <>
          <div style={styles.controlsGrid}>
            <div style={styles.controlBox}>
              <label style={styles.label}>Activity 4.5: Slide Magnet B & Test Mystery Bar</label>
              <input
                type="range"
                min="35"
                max="150"
                value={distance}
                onChange={(e) => setDistance(Number(e.target.value))}
                style={styles.slider}
              />
              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setTargetType('magnet')}
                  style={targetType === 'magnet' ? styles.pillActive : styles.pill}
                >
                  Magnet A
                </button>
                <button
                  type="button"
                  onClick={() => setTargetType('iron')}
                  style={targetType === 'iron' ? styles.pillActive : styles.pill}
                >
                  Mystery Iron Bar
                </button>
                {targetType === 'magnet' && (
                  <button type="button" onClick={() => setTargetFlipped((p) => !p)} style={styles.pill}>
                    <FlipHorizontal size={13} /> Flip A
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRightMagnetLeftPole((p) => (p === 'N' ? 'S' : 'N'))}
                  style={rightMagnetLeftPole === 'N' ? styles.pillRed : styles.pillBlue}
                >
                  Magnet B Facing: {rightMagnetLeftPole}
                </button>
              </div>
            </div>

            <div style={styles.stageWrapper}>
              <svg viewBox="0 0 520 205" style={styles.svg}>
                <rect x="0" y="0" width="520" height="205" fill="#f8fafc" rx="10" />
                <line x1="30" y1="152" x2="490" y2="152" stroke="#cbd5e1" strokeWidth="2" />

                {[95, 125, 155, 185, 215].map((px) => (
                  <circle
                    key={px}
                    cx={px + targetShiftX}
                    cy="145"
                    r="6"
                    fill="#fde68a"
                    stroke="#d97706"
                    strokeWidth="1.5"
                  />
                ))}

                <g transform={`translate(${80 + targetShiftX}, 105)`}>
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
                        Mystery Iron Bar (?)
                      </text>
                    </>
                  )}
                </g>

                {interaction !== 'neutral' && (
                  <text
                    x="260"
                    y="45"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill={interaction === 'repel' ? '#dc2626' : '#059669'}
                  >
                    {interaction === 'repel'
                      ? '← REPULSION (Like Poles Repel!) →'
                      : '→ ATTRACTION (Pulls Closer!) ←'}
                  </text>
                )}

                <g transform={`translate(${230 + distance}, 105)`}>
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
                </g>
              </svg>
            </div>

            {/* Activity 4.6 & 4.7 Compact Compass + Barrier Tester */}
            <div style={styles.controlBox}>
              <label style={styles.label}>Activities 4.6 & 4.7: Compass Deflection Through Barriers</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <svg viewBox="0 0 180 95" style={{ width: '170px', flexShrink: 0 }}>
                  <rect x="6" y="34" width="46" height="24" rx="3" fill={compassPole === 'N' ? '#ef4444' : '#3b82f6'} />
                  <text x="29" y="50" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="12">
                    {compassPole}
                  </text>
                  {barrier !== 'none' && (
                    <rect
                      x="78"
                      y="14"
                      width="10"
                      height="66"
                      rx="2"
                      fill={currentBarrier.color}
                      fillOpacity={barrier === 'glass' ? 0.35 : 0.85}
                    />
                  )}
                  <g transform="translate(135, 47)">
                    <circle cx="0" cy="0" r="32" fill="#fff" stroke="#475569" strokeWidth="2" />
                    <g transform={`rotate(${needleAngle})`} style={{ transition: 'transform 0.45s ease' }}>
                      <polygon points="0,-22 4,0 -4,0" fill="#ef4444" />
                      <polygon points="0,22 4,0 -4,0" fill="#3b82f6" />
                    </g>
                  </g>
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setCompassPole((p) => (p === 'N' ? 'S' : 'N'))}
                    style={compassPole === 'N' ? styles.pillRed : styles.pillBlue}
                  >
                    Facing Pole: {compassPole}
                  </button>
                  <div style={styles.btnGroup}>
                    {Object.entries(BARRIERS).map(([k, item]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setBarrier(k)}
                        style={barrier === k ? styles.pillActive : styles.pill}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p style={styles.observationNote}>
            <Sparkles size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              Repulsion is the sure test of magnetism (an iron bar attracts both N and S poles). Also, magnetic force passes freely through non-magnetic sheets like wood, cardboard, plastic, and glass!
            </span>
          </p>
        </>
      )}

      {/* ==================== SECTION 4.5: FUN WITH MAGNETS & SAFE STORAGE ==================== */}
      {section === '4.5' && (
        <>
          <div style={styles.controlsGrid}>
            {/* Matchbox-Magnet Cars (Fig. 4.14) */}
            <div style={styles.controlBox}>
              <label style={styles.label}>Fun with Magnets: Matchbox-Magnet Cars (Fig. 4.14)</label>
              <svg viewBox="0 0 240 135" style={styles.svg}>
                <rect x="0" y="0" width="240" height="135" fill="#ffffff" rx="8" stroke="#e2e8f0" />
                <line x1="15" y1="106" x2="225" y2="106" stroke="#cbd5e1" strokeWidth="2" />

                {/* Left Car */}
                <g
                  transform={`translate(${carFacingSamePole ? 24 : 58}, 64)`}
                  style={{ transition: 'transform 0.5s ease' }}
                >
                  <rect x="0" y="10" width="54" height="24" rx="4" fill="#f59e0b" />
                  <rect x="8" y="0" width="38" height="12" rx="2" fill="#ef4444" />
                  <text x="38" y="9" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">
                    N
                  </text>
                  <circle cx="13" cy="36" r="6" fill="#1e293b" />
                  <circle cx="41" cy="36" r="6" fill="#1e293b" />
                </g>

                {/* Right Car */}
                <g
                  transform={`translate(${carFacingSamePole ? 162 : 128}, 64)`}
                  style={{ transition: 'transform 0.5s ease' }}
                >
                  <rect x="0" y="10" width="54" height="24" rx="4" fill="#0ea5e9" />
                  <rect
                    x="8"
                    y="0"
                    width="38"
                    height="12"
                    rx="2"
                    fill={carFacingSamePole ? '#ef4444' : '#3b82f6'}
                  />
                  <text x="16" y="9" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">
                    {carFacingSamePole ? 'N' : 'S'}
                  </text>
                  <circle cx="13" cy="36" r="6" fill="#1e293b" />
                  <circle cx="41" cy="36" r="6" fill="#1e293b" />
                </g>

                <text x="120" y="25" textAnchor="middle" fontSize="11" fontWeight="700" fill={carFacingSamePole ? '#dc2626' : '#059669'}>
                  {carFacingSamePole
                    ? 'Like poles (N–N) face each other → Cars race apart!'
                    : 'Unlike poles (N–S) face each other → Cars speed together!'}
                </text>
              </svg>

              <button
                type="button"
                onClick={() => setCarFacingSamePole((p) => !p)}
                style={styles.primaryActionBtn}
              >
                Flip Right Car Magnet ({carFacingSamePole ? 'Switch to N–S' : 'Switch to N–N'})
              </button>
            </div>

            {/* Safe Storage of Bar Magnets (Page 73) */}
            <div style={styles.controlBox}>
              <label style={styles.label}>How to Keep Magnets Safe (Magnetic Keepers)</label>
              <svg viewBox="0 0 240 135" style={styles.svg}>
                <rect x="0" y="0" width="240" height="135" fill="#ffffff" rx="8" stroke="#e2e8f0" />

                {/* Top Magnet */}
                <rect x="65" y="34" width="55" height="22" fill="#ef4444" />
                <rect x="120" y="34" width="55" height="22" fill="#3b82f6" />
                <text x="92" y="49" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                  N
                </text>
                <text x="147" y="49" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                  S
                </text>

                {/* Wooden Piece in Between */}
                {storageWood && (
                  <rect x="65" y="58" width="110" height="14" fill="#d97706" rx="2" />
                )}

                {/* Bottom Magnet */}
                <rect
                  x="65"
                  y="74"
                  width="55"
                  height="22"
                  fill={storageUnlikeAligned ? '#3b82f6' : '#ef4444'}
                />
                <rect
                  x="120"
                  y="74"
                  width="55"
                  height="22"
                  fill={storageUnlikeAligned ? '#ef4444' : '#3b82f6'}
                />
                <text x="92" y="89" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                  {storageUnlikeAligned ? 'S' : 'N'}
                </text>
                <text x="147" y="89" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                  {storageUnlikeAligned ? 'N' : 'S'}
                </text>

                {/* Two Soft Iron Keepers Across the Ends */}
                {storageKeepers && (
                  <>
                    <rect x="51" y="34" width="12" height="62" rx="2" fill="#475569" />
                    <rect x="177" y="34" width="12" height="62" rx="2" fill="#475569" />
                  </>
                )}

                <text x="120" y="120" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={isStorageSafe ? '#059669' : '#d97706'}>
                  {isStorageSafe
                    ? 'Properly Stored! Magnetic strength preserved.'
                    : 'Incomplete setup — toggle all 3 rules below'}
                </text>
              </svg>

              <div style={styles.btnGroup}>
                <button
                  type="button"
                  onClick={() => setStorageUnlikeAligned((p) => !p)}
                  style={storageUnlikeAligned ? styles.pillActive : styles.pill}
                >
                  1. Unlike Poles Same Side
                </button>
                <button
                  type="button"
                  onClick={() => setStorageWood((p) => !p)}
                  style={storageWood ? styles.pillActive : styles.pill}
                >
                  2. Wood Spacer
                </button>
                <button
                  type="button"
                  onClick={() => setStorageKeepers((p) => !p)}
                  style={storageKeepers ? styles.pillActive : styles.pill}
                >
                  3. Soft Iron Keepers
                </button>
              </div>
            </div>
          </div>

          <p style={styles.observationNote}>
            <ShieldCheck size={15} style={{ flexShrink: 0, color: '#059669' }} />
            <span>
              Never heat, hammer, or drop magnets—and keep them away from mobile phones and remote controls. Store bar magnets in pairs with unlike poles on the same side, a wooden piece between them, and two soft iron keepers across the ends.
            </span>
          </p>
        </>
      )}

      {/* ==================== BONUS MINI-GAME: MYSTERY BARS ==================== */}
      {section === 'bonus' && <MagnetMysteryGame />}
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
    gap: '6px',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '10px',
  },
  tab: {
    padding: '6px 10px',
    fontSize: '11.5px',
    fontWeight: '500',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    background: '#f8fafc',
    color: '#475569',
    cursor: 'pointer',
  },
  tabActive: {
    padding: '6px 10px',
    fontSize: '11.5px',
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
    maxHeight: '210px',
    height: 'auto',
    display: 'block',
  },
  controlsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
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
    padding: '5px 9px',
    fontSize: '11.5px',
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
    padding: '5px 9px',
    fontSize: '11.5px',
    fontWeight: '600',
    borderRadius: '7px',
    border: '1px solid #10b981',
    background: '#ecfdf5',
    color: '#065f46',
    cursor: 'pointer',
  },
  pillRed: {
    padding: '5px 9px',
    fontSize: '11.5px',
    fontWeight: '600',
    borderRadius: '7px',
    border: '1px solid #ef4444',
    background: '#fef2f2',
    color: '#b91c1c',
    cursor: 'pointer',
  },
  pillBlue: {
    padding: '5px 9px',
    fontSize: '11.5px',
    fontWeight: '600',
    borderRadius: '7px',
    border: '1px solid #3b82f6',
    background: '#eff6ff',
    color: '#1d4ed8',
    cursor: 'pointer',
  },
  primaryActionBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '7px 12px',
    fontSize: '12px',
    fontWeight: '600',
    borderRadius: '8px',
    border: '1px solid #10b981',
    background: '#10b981',
    color: '#ffffff',
    cursor: 'pointer',
  },
  tableWrapper: {
    overflowX: 'auto',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '12px',
    textAlign: 'left',
  },
  th: {
    background: '#f1f5f9',
    padding: '7px 10px',
    fontWeight: '600',
    color: '#334155',
    borderBottom: '1px solid #e2e8f0',
  },
  td: {
    padding: '6px 10px',
    borderBottom: '1px solid #f1f5f9',
  },
  tagGreen: {
    background: '#ecfdf5',
    color: '#065f46',
    padding: '2px 7px',
    borderRadius: '999px',
    fontWeight: '600',
    fontSize: '11px',
  },
  tagGray: {
    background: '#f1f5f9',
    color: '#475569',
    padding: '2px 7px',
    borderRadius: '999px',
    fontWeight: '500',
    fontSize: '11px',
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