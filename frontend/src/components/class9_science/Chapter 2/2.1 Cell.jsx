import React, { useState, useEffect, useRef } from 'react';
import './2.1 Cell.css';

import robertHookeImg from '../asset/robert_hooke_portrait.jpg';
import corkMicroscopeImg from '../asset/hooke_cork_microscope.png';
import corkImg from '../asset/cork.png';
import lightMicroscopeImg from '../asset/compound_light_microscope.png';
import onionCellsViewImg from '../asset/onion_epidermal_cells.jpg';
import colocasiaSemImg from '../asset/colocasia_leaf_sem.webp';
import CorkCellsImg from '../asset/cork_cell.png';

const TOTAL = 5;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const SLIDE_TITLES = [
  'Limit of resolution of the human eye',
  'How do we see what the eye cannot?',
  'Robert Hooke and the first cells, 1665',
  'The light microscope in your school lab',
  'Activity 2.1: estimate the size of a cell',
];

/* ---------- Two dots, centres `centrePx` apart (flex gap = no overlap) ---------- */
function DotPair({ centrePx, animate = false }) {
  const [shown, setShown] = useState(animate ? 0 : centrePx);
  useEffect(() => {
    if (!animate) return undefined;
    const t = setTimeout(() => setShown(centrePx), 40);
    return () => clearTimeout(t);
  }, [centrePx, animate]);
  const gap = Math.max(0, (animate ? shown : centrePx) - 14);
  return (
    <div className={`c21-dots ${animate ? 'is-smooth' : ''}`} style={{ gap: `${gap}px` }}>
      <span className="c21-dot" />
      <span className="c21-dot" />
    </div>
  );
}

/* ---------- Pointer-based drag (mouse + touch). Position is a fraction of the stage. ---------- */
function Draggable({ pos, setPos, onDrop, onActivate, className = '', label, children }) {
  const state = useRef({ down: false, moved: false });

  const frac = (e) => {
    const r = e.currentTarget.parentElement.getBoundingClientRect();
    return {
      x: clamp((e.clientX - r.left) / r.width, 0.05, 0.95),
      y: clamp((e.clientY - r.top) / r.height, 0.08, 0.92),
    };
  };

  return (
    <button
      type="button"
      aria-label={label}
      className={`c21-drag ${className}`}
      style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.drag = '1';
        state.current = { down: true, moved: false };
      }}
      onPointerMove={(e) => {
        if (!state.current.down) return;
        state.current.moved = true;
        setPos(frac(e));
      }}
      onPointerUp={(e) => {
        const wasMoved = state.current.moved;
        state.current.down = false;
        delete e.currentTarget.dataset.drag;
        if (wasMoved && onDrop) onDrop(frac(e));
      }}
      onClick={() => {
        if (state.current.moved) {
          state.current.moved = false;
          return;
        }
        if (onActivate) onActivate();
      }}
    >
      {children}
    </button>
  );
}

/* ---------- Plain definition list used under each stage ---------- */
function Notes({ items }) {
  return (
    <dl className="c21-notes">
      {items.map(([term, text]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}



/* ---------- 2: lens slide ---------- */
const LENS_TARGET = { x: 0.5, y: 0.5 };
const LENS_START = { x: 0.16, y: 0.5 };
const nearDot = (p) => Math.abs(p.x - LENS_TARGET.x) < 0.1 && Math.abs(p.y - LENS_TARGET.y) < 0.2;

function LensSlide() {
  const [pos, setPos] = useState(LENS_START);
  const [mag, setMag] = useState(10);
  const over = nearDot(pos);
  const apparent = 0.05 * mag;

  return (
    <>
      
      <p className="c21-lead">
        These two dots are only 0.05 mm apart, so the eye sees one point. Drag the convex lens over
        the dot.
      </p>

      <div className="c21-stage c21-lensstage">
        <div className="c21-center">
          <span className="c21-dot" />
        </div>

        <Draggable
          pos={pos}
          setPos={setPos}
          label="Convex lens. Drag it onto the dot."
          className={`c21-lens ${mag === 100 ? 'is-big' : ''} ${over ? 'is-over' : ''}`}
          onDrop={(p) => nearDot(p) && setPos(LENS_TARGET)}
          onActivate={() => setPos(over ? LENS_START : LENS_TARGET)}
        >
          <span className="c21-lens-handle" />
          <span className="c21-lens-glass">
            {over && <DotPair key={mag} animate centrePx={mag === 10 ? 46 : 112} />}
          </span>
        </Draggable>

        {!over && <span className="c21-hint">Drag the lens onto the dot</span>}
      </div>

      <div className="c21-row">
        {[
          [10, 'Single convex lens, 10X'],
          [100, 'Objective + eyepiece, 100X'],
        ].map(([m, label]) => (
          <button
            key={m}
            type="button"
            className={`c21-chip ${mag === m ? 'is-on' : ''}`}
            onClick={() => setMag(m)}
          >
            {label}
          </button>
        ))}
      </div>

      <p key={`${over}-${mag}`} className="c21-result c21-pop">
        {over
          ? `Through the ${mag}X lens the gap looks like ${apparent} mm. That is above 0.1 mm, so the two dots are seen as separate.`
          : 'With the eye alone, 0.05 mm is below the 0.1 mm limit of resolution, so the dots merge.'}
      </p>

      <Notes
        items={[
          ['Convex lens', 'A lens that is thicker at the centre than at the edges. It bends light rays towards each other, so an object seen through it looks larger.'],
          ['Magnification', 'The number of times larger an object appears. A 10X lens makes it look 10 times larger.'],
          ['Objective lens and eyepiece', 'A microscope uses two lenses together. Total magnification = eyepiece magnification × objective magnification.'],
        ]}
      />
    </>
  );
}

/* ---------- 3 and 4: place a specimen on the microscope stage, then tap the eyepiece ---------- */
/* Positions are fractions of the microscope image (x from left, y from top).
   Adjust these numbers if your image crops differ. */
const SPOTS = {
  cork: { stage: { x: 0.6, y: 0.78 }, eye: { x: 0.8, y: 0.06 } },
  slide: { stage: { x: 0.48, y: 0.68 }, eye: { x: 0.45, y: 0.05 } },
};
const ITEM_START = { x: 0.12, y: 0.86 };

function Specimen({ kind }) {
  return kind === 'cork' ? (
    <img className=" c21-cork-img" src={corkImg} alt="" draggable={false} />
  ) : (
    <svg className="c21-glass-slide" viewBox="0 0 120 44" aria-hidden="true">
      <defs>
        <linearGradient id="c21-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#dcebef" stopOpacity="0.8" />
          <stop offset="1" stopColor="#bcd3d9" stopOpacity="0.85" />
        </linearGradient>
        <pattern id="c21-onion" width="5" height="3.6" patternUnits="userSpaceOnUse">
          <rect width="5" height="3.6" fill="#efd9e0" />
          <rect x="0.3" y="0.3" width="4.4" height="3" fill="none" stroke="#c297a8" strokeWidth="0.35" />
        </pattern>
      </defs>

      {/* glass body and its thick edge */}
      <rect x="2" y="9" width="116" height="31" rx="2" fill="#8fb0b7" fillOpacity="0.7" />
      <rect x="2" y="6" width="116" height="31" rx="2" fill="url(#c21-glass)" stroke="#9fb3b8" strokeWidth="1.2" />

      {/* frosted label end */}
      <rect x="4" y="8" width="26" height="27" rx="1.5" fill="#f5f7f6" stroke="#c9d3d1" strokeWidth="0.8" />
      <line x1="8" y1="16" x2="26" y2="16" stroke="#c2cbc8" strokeWidth="0.8" />
      <line x1="8" y1="21" x2="22" y2="21" stroke="#c2cbc8" strokeWidth="0.8" />

      {/* onion peel: thin, pink, translucent, made of cells */}
      <path
        d="M52 14 C60 11 72 12 79 15 C85 19 84 26 78 29 C70 32 58 32 52 29 C47 25 47 18 52 14 Z"
        fill="url(#c21-onion)"
        stroke="#b88fa0"
        strokeWidth="0.8"
        fillOpacity="0.92"
      />

      {/* coverslip on top of the peel */}
      <rect x="44" y="10" width="44" height="24" rx="1" fill="#ffffff" fillOpacity="0.28" stroke="#b4c8cd" strokeWidth="0.9" />

      {/* glass shine */}
      <path d="M8 8 L40 8 L30 36 L4 36 Z" fill="#ffffff" fillOpacity="0.18" />
      <line x1="92" y1="8" x2="116" y2="8" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.9" />
    </svg>
  );
}

function LabBench({ scopeImg, kind, itemName, scopeAlt, seeText, withObjectives, viewImg }) {
  const spot = SPOTS[kind];
  const stageRef = useRef(null);
  const scopeRef = useRef(null);
  const [pos, setPos] = useState(ITEM_START);
  const [placed, setPlaced] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [obj, setObj] = useState(10);
  const [cut, setCut] = useState(kind !== 'cork');
  const [cutting, setCutting] = useState(false);

  /* interactive viewing: drag the slide around inside the circle */
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef(null);

  const zoom = kind === 'cork' ? 1.3 : obj === 40 ? 2.2 : 1.3;
  const maxPan = (zoom - 1) * (withObjectives ? 100 : 75);

  const onPanDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: pan.x, oy: pan.y };
    setDragging(true);
  };
  const onPanMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    setPan({
      x: clamp(d.ox + e.clientX - d.sx, -maxPan, maxPan),
      y: clamp(d.oy + e.clientY - d.sy, -maxPan, maxPan),
    });
  };
  const onPanUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const doCut = () => {
    setCutting(true);
    setTimeout(() => {
      setCutting(false);
      setCut(true);
    }, 1500);
  };

  // distance (px) from a stage position to the microscope's stage point
  const distToStage = (p) => {
    if (!stageRef.current || !scopeRef.current) return 999;
    const s = stageRef.current.getBoundingClientRect();
    const w = scopeRef.current.getBoundingClientRect();
    return Math.hypot(
      s.left + p.x * s.width - (w.left + spot.stage.x * w.width),
      s.top + p.y * s.height - (w.top + spot.stage.y * w.height)
    );
  };
  const hot = !placed && distToStage(pos) < 60;

  const reset = () => {
    setPos(ITEM_START);
    setPlaced(false);
    setViewing(false);
    setObj(10);
    setCut(kind !== 'cork');
    setCutting(false);
    setPan({ x: 0, y: 0 });
    setDragging(false);
  };

  return (
    <>
      <div className={`c21-stage c21-tall ${withObjectives ? 'is-compound' : ''}`} ref={stageRef}>
        <div className="c21-view-row">
          <div className="c21-scope-wrap" ref={scopeRef}>
            <img className="c21-blend c21-scope" src={scopeImg} alt={scopeAlt} draggable={false} />

            {!placed && (
              <span
                className={`c21-target ${hot ? 'is-hot' : ''}`}
                style={{ left: `${spot.stage.x * 100}%`, top: `${spot.stage.y * 100}%` }}
              />
            )}

            {placed && (
              <button
                type="button"
                className="c21-placed"
                aria-label={`Remove the ${itemName}`}
                style={{ left: `${spot.stage.x * 100}%`, top: `${spot.stage.y * 100}%` }}
                onClick={reset}
              >
                <Specimen kind={kind} />
              </button>
            )}

            {placed && !viewing && (
              <button
                type="button"
                className="c21-tap"
                style={{ left: `${spot.eye.x * 100}%`, top: `${spot.eye.y * 100}%` }}
                onClick={() => setViewing(true)}
              >
                Tap to see
              </button>
            )}
          </div>

          {viewing && (
            <div className="c21-view-col c21-pop">
              <div
                className={`c21-circle c21-pannable ${dragging ? 'is-grabbing' : ''}`}
                onPointerDown={onPanDown}
                onPointerMove={onPanMove}
                onPointerUp={onPanUp}
                onPointerCancel={onPanUp}
              >
                <img
                  className="c21-fill"
                  src={kind === 'cork' ? CorkCellsImg : viewImg}
                  alt={kind === 'cork' ? 'Cork cells seen through the microscope' : 'Onion epidermal cells'}
                  draggable={false}
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transition: dragging ? 'none' : undefined,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* uncut cork with a horizontal knife resting on its right side */}
        {!placed && !cut && (
          <div
            className="c21-uncut"
            style={{ left: `${ITEM_START.x * 100}%`, top: `${ITEM_START.y * 100}%` }}
          >
            <img
              className={`c21-cork-block c21-half-top ${cutting ? 'is-cutting' : ''}`}
              src={corkImg}
              alt="Piece of cork"
              draggable={false}
            />
            <img
              className="c21-cork-block c21-half-bottom"
              src={corkImg}
              alt=""
              draggable={false}
            />
            <svg
              className={`c21-knife ${cutting ? 'is-cutting' : ''}`}
              viewBox="0 0 150 22"
              aria-hidden="true"
            >
              {/* blade (tip on the left, flat spine on top) */}
              <polygon points="2,11 40,3 104,3 104,11 40,11" fill="#d5dadc" stroke="#6f7672" strokeWidth="1.5" strokeLinejoin="round" />
              {/* guard */}
              <rect x="104" y="1" width="5" height="16" rx="1" fill="#6f7672" />
              {/* handle */}
              <rect x="109" y="3" width="39" height="12" rx="6" fill="#262a28" />
            </svg>
          </div>
        )}

        {/* upper half stays behind after the cut */}
        {!placed && cut && kind === 'cork' && (
          <div
            className="c21-uncut"
            style={{ left: `${ITEM_START.x * 100}%`, top: `${ITEM_START.y * 100}%` }}
          >
            <img className="c21-cork-block c21-half-top is-cutting" src={corkImg} alt="" draggable={false} />
          </div>
        )}

        {!placed && cut && (
          <Draggable
            pos={pos}
            setPos={setPos}
            label={`${itemName}. Drag it onto the microscope stage.`}
            className="c21-item"
            onDrop={(p) => {
              if (distToStage(p) < 60) setPlaced(true);
            }}
            onActivate={() => setPlaced(true)}
          >
            <Specimen kind={kind} />
          </Draggable>
        )}
      </div>

      <div className="c21-row c21-centered">
        {!placed && !cut && (
          <>
            <p className="c21-hint-text">Hooke first cut the cork into a very thin slice, so light could pass through.</p>
            <button type="button" className="c21-btn" onClick={doCut} disabled={cutting}>
              {cutting ? 'Cutting...' : 'Cut with knife'}
            </button>
          </>
        )}
        {!placed && cut && <p className="c21-hint-text">Drag the {itemName} onto the microscope stage.</p>}

        {placed && !viewing && (
          <p className="c21-hint-text">Now tap the eyepiece at the top of the microscope.</p>
        )}
        {viewing && (
          <p className="c21-hint-text">Drag inside the circle to move the slide.</p>
        )}
        {viewing && withObjectives &&
          [10, 40].map((o) => (
            <button
              key={o}
              type="button"
              className={`c21-chip ${obj === o ? 'is-on' : ''}`}
              onClick={() => {
                setObj(o);
                setPan({ x: 0, y: 0 });
              }}
            >
              {o}X objective
            </button>
          ))}
        {placed && (
          <button type="button" className="c21-btn is-quiet" onClick={reset}>
            Start again
          </button>
        )}
      </div>

      {viewing && (
        <p className="c21-result c21-pop">
          {withObjectives ? `${seeText} Eyepiece 10X × objective ${obj}X = ${obj * 10}X.` : seeText}
        </p>
      )}
    </>
  );
}

/* ---------- 5: Activity 2.1 (textbook values: 25 cells, 200 µm) ---------- */
const FIELD_MM = 5;
const CELLS = 25;                    // textbook: 25 cells along the diameter
const FIELD_UM = FIELD_MM * 1000;    // 5000 µm
const SIZE_UM = FIELD_UM / CELLS;    // 200 µm

/* Round field of view.
   showMarker: circle + 0-10 mm ruler (step 1)
   otherwise : circle on its own with the red diameter line (step 3) */
function FieldView({ img, mm = 0, showMarker = false, showLine = false }) {
  if (!showMarker) {
    return (
      <div className="c21-solo">
        <div className="c21-fieldcircle">
          <img className="c21-fill" src={img} alt="Field of view" draggable={false} />
          {showLine && <span className="c21-diameter" />}
        </div>
      </div>
    );
  }

  return (
    <div className="c21-rulerfield">
      <div className="c21-fieldcircle">
        <img className="c21-fill" src={img} alt="Field of view" draggable={false} />
      </div>
      <div className="c21-rulerbar">
        {Array.from({ length: 11 }).map((_, i) => (
          <span key={i} className="c21-rtick" style={{ left: `${i * 10}%` }}>
            <i />
            <b>{i}</b>
          </span>
        ))}
      </div>
      <span className="c21-marker" style={{ left: `${mm * 10}%` }} />
    </div>
  );
}

function Activity() {
  const [act, setAct] = useState(1);
  const [mm, setMm] = useState(0);
  const [convert, setConvert] = useState('');
  const [convertChecked, setConvertChecked] = useState(false);
  const [counted, setCounted] = useState(0);
  const [counting, setCounting] = useState(false);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);

  /* auto-count: tick up, then stop when all cells are counted */
  useEffect(() => {
    if (!counting) return undefined;
    const id = setInterval(() => setCounted((c) => Math.min(c + 1, CELLS)), 70);
    return () => clearInterval(id);
  }, [counting]);

  useEffect(() => {
    if (counting && counted >= CELLS) setCounting(false);
  }, [counting, counted]);

  const measured = mm === FIELD_MM;
  const convertRight = Number(convert) === FIELD_UM;
  const right = answer.trim() !== '' && Math.abs(Number(answer) - SIZE_UM) <= 2;

  return (
    <>
      

      {/* ---------- Step 1: measure the field of view ---------- */}
      {act === 1 && (
        <>
          <p className="c21-lead">
            Step 1. A transparent millimetre ruler is placed under the microscope. Slide the marker
            to the edge of the circular field of view to read its diameter.
          </p>
          <div className="c21-stage c21-col">
            <FieldView img={onionCellsViewImg} mm={mm} showMarker />
            <input
              type="range"
              min="0"
              max="10"
              step="0.5"
              value={mm}
              style={{ maxWidth: 420 }}
              aria-label="Ruler marker in millimetres"
              onChange={(e) => setMm(Number(e.target.value))}
            />
          </div>
          <p key={`${mm}-${measured}`} className={`c21-result ${measured ? 'c21-pop' : ''}`}>
            {measured
              ? 'The field of view is 5 mm across.'
              : `Marker at ${mm} mm. Keep sliding to the edge of the circle.`}
          </p>
          {measured && (
            <div className="c21-row">
              <button type="button" className="c21-btn" onClick={() => setAct(2)}>
                Next step
              </button>
            </div>
          )}
          <Notes
            items={[
              ['Field of view', 'The circular area you can see through the eyepiece.'],
              ['Why a ruler?', 'A cell is too small to measure directly, so we measure the field first and compare the cells to it.'],
            ]}
          />
        </>
      )}

      {/* ---------- Step 2: mm to µm ---------- */}
      {act === 2 && (
        <>
          <p className="c21-lead">
            Step 2. Cells are tiny, so convert the diameter from millimetres to micrometres. 1 mm =
            1000 µm.
          </p>
          <div className="c21-stage c21-col">
            <p className="c21-formula">5 mm × 1000 = ? µm</p>
            <div className="c21-row c21-centered">
              <input
                type="number"
                className="c21-input"
                placeholder="Diameter in µm"
                value={convert}
                onChange={(e) => {
                  setConvert(e.target.value);
                  setConvertChecked(false);
                }}
              />
              <button type="button" className="c21-btn" onClick={() => setConvertChecked(true)}>
                Check answer
              </button>
            </div>
          </div>
          {convertChecked && (
            <p key={String(convertRight)} className="c21-result c21-pop">
              {convertRight ? 'Correct: 5 mm = 5000 µm.' : 'Not yet. Multiply 5 by 1000.'}
            </p>
          )}
          {convertChecked && convertRight && (
            <div className="c21-row">
              <button type="button" className="c21-btn" onClick={() => setAct(3)}>
                Next step
              </button>
            </div>
          )}
          <Notes items={[['Micrometre (µm)', 'One-thousandth of a millimetre. 1 mm = 1000 µm.']]} />
        </>
      )}

      {/* ---------- Step 3: count cells across the diameter ---------- */}
      {act === 3 && (
        <>
          <p className="c21-lead">
            Step 3. Swap in the onion peel slide. Suppose 25 cells are seen along the diameter. Tap
            the cells, or let the strip count them for you.
          </p>
          <div className="c21-stage c21-col">
            <FieldView img={onionCellsViewImg} showLine />
            <div className="c21-strip" role="group" aria-label="Cells along the diameter">
              {Array.from({ length: CELLS }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Cell ${i + 1}`}
                  className={`c21-cell ${i < counted ? 'is-on' : ''}`}
                  onClick={() => {
                    setCounting(false);
                    setCounted(i + 1);
                  }}
                />
              ))}
            </div>
            <strong className="c21-count-num">{counted} cells</strong>
          </div>
          <div className="c21-row">
            <button
              type="button"
              className="c21-btn is-quiet"
              onClick={() => {
                setCounted(0);
                setCounting(true);
              }}
            >
              Count for me
            </button>
            {counted === CELLS && (
              <button type="button" className="c21-btn" onClick={() => setAct(4)}>
                Next step
              </button>
            )}
          </div>
          <p className="c21-fine">Tap a cell to count up to it, or let the strip count for you.</p>
        </>
      )}

      {/* ---------- Step 4: divide ---------- */}
      {act === 4 && (
        <>
          <p className="c21-lead">Step 4. Divide the diameter by the number of cells.</p>
          <div className="c21-stage c21-col">
            <p className="c21-formula">Size of 1 cell = 5000 µm ÷ 25 cells</p>
            <div className="c21-row c21-centered">
              <input
                type="number"
                className="c21-input"
                placeholder="Size in µm"
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  setChecked(false);
                }}
              />
              <button type="button" className="c21-btn" onClick={() => setChecked(true)}>
                Check answer
              </button>
            </div>
          </div>
          {checked && (
            <p key={String(right)} className="c21-result c21-pop">
              {right ? 'Correct: one cell is about 200 µm wide.' : 'Not yet. Work out 5000 ÷ 25.'}
            </p>
          )}
          {checked && right && (
            <div className="c21-row">
              <button type="button" className="c21-btn" onClick={() => setAct(5)}>
                What does this tell us?
              </button>
            </div>
          )}
          <Notes
            items={[
              ['Estimated cell size', 'Diameter of the visible field in µm ÷ number of cells along the diameter.'],
            ]}
          />
        </>
      )}

      {/* ---------- Step 5: what it tells us ---------- */}
      {act === 5 && (
        <>
          <p className="c21-lead">What this tells us</p>
          <div className="c21-stage c21-col">
            <p className="c21-formula">200 µm = 0.2 mm</p>
            <p className="c21-fine" style={{ textAlign: 'center' }}>
              If an onion peel cell is 200 µm, how much does a light microscope magnify it? With a
              10X eyepiece and a 10X objective, the total magnification is 10 × 10 = 100X.
            </p>
            <p className="c21-formula">10X × 10X = 100X</p>
            <p className="c21-fine" style={{ textAlign: 'center' }}>
              Total magnification = eyepiece × objective. At 100X, a cell of 200 µm appears 100
              times larger than it really is.
            </p>
          </div>
        </>
      )}
    </>
  );
}
/* ---------- Main component ---------- */
export default function CellStudy21({ onComplete }) {
  const [step, setStep] = useState(1);
  const [gapMm, setGapMm] = useState(0.5);
  const [playing, setPlaying] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    if (!playing) return undefined;
    timer.current = setInterval(() => {
      setGapMm((g) => {
        const next = Number((g - 0.02).toFixed(2));
        if (next <= 0.04) {
          setPlaying(false);
          return 0.04;
        }
        return next;
      });
    }, 110);
    return () => clearInterval(timer.current);
  }, [playing]);

  const resolved = gapMm >= 0.1;
  const goTo = (s) => setStep(clamp(s, 1, TOTAL));

  return (
    <div className="c21">
      <header className="c21-head">
  <h1 className="c21-main">2.1 How to study cells?</h1>
  <div className="c21-subline">{SLIDE_TITLES[step - 1]}</div>

  <nav
    className="c21-bars"
    aria-label="Lesson slides"
    style={{ '--n': TOTAL, '--i': step - 1 }}
  >
    {SLIDE_TITLES.map((title, i) => (
      <button
        key={title}
        type="button"
        title={title}
        aria-label={`Go to slide ${i + 1}: ${title}`}
        aria-current={step === i + 1 ? 'step' : undefined}
        className="c21-bar"
        onClick={() => goTo(i + 1)}
      >
        <span className="c21-bar-fill" />
      </button>
    ))}
    <span className="c21-bar-active" aria-hidden="true" />
  </nav>
</header>

      <main className="c21-slide" key={step}>
        {step === 1 && (
          <>
            
            <p className="c21-lead">
              Look at two dots on paper from 25 cm. Drag the slider to bring them closer.
            </p>

            <div className="c21-stage">
              <div className="c21-center">
                {resolved ? <DotPair centrePx={gapMm * 360} /> : <span key="one" className="c21-dot is-merged" />}
              </div>
            </div>

            <div className="c21-slider">
              <label htmlFor="c21-gap">Distance between the dots</label>
              <strong>{gapMm.toFixed(2)} mm</strong>
            </div>
            <input
              id="c21-gap"
              type="range"
              min="0.02"
              max="0.5"
              step="0.02"
              value={gapMm}
              onChange={(e) => {
                setPlaying(false);
                setGapMm(Number(e.target.value));
              }}
            />

            <div className="c21-row">
              <button
                type="button"
                className="c21-btn"
                onClick={() => {
                  if (gapMm <= 0.04) setGapMm(0.5);
                  setPlaying((p) => !p);
                }}
              >
                {playing ? 'Pause' : 'Move dots closer'}
              </button>
              <button
                type="button"
                className="c21-btn is-quiet"
                onClick={() => {
                  setPlaying(false);
                  setGapMm(0.5);
                }}
              >
                Reset
              </button>
            </div>

            <p key={resolved} className="c21-result c21-pop">
              {resolved
                ? 'Two separate dots. The eye can still tell them apart.'
                : 'The dots have merged into one point.'}
            </p>
            <p className={`c21-def ${resolved ? '' : 'is-on'}`}>
              From about 25 cm, two points about 0.1 mm apart can be seen as distinct. Closer than
              that, they look like one point. This is the limit of resolution of the human eye:
              0.1 mm.
            </p>
            <Notes
              items={[
                ['Near point', 'The closest distance, about 25 cm, at which the eye can see an object clearly without strain.'],
                ['Why cells need help', 'A cell is usually too small to be seen by the unaided eye, so biologists needed a way to magnify it.'],
              ]}
            />
          </>
        )}

        {step === 2 && <LensSlide />}

        {step === 3 && (
          <>
            
            <div className="c21-who">
              <img className="c21-blend" src={robertHookeImg} alt="Robert Hooke" />
              <p className="c21-lead">
                In 1665 Robert Hooke looked at a thin slice of cork through his own microscope.
                Place the cork on the stage, then look through the eyepiece.
              </p>
            </div>
            <LabBench
              scopeImg={corkMicroscopeImg}
              kind="cork"
              itemName="cork slice"
              scopeAlt="Robert Hooke's microscope"
              seeText="Small box-like compartments. They reminded Hooke of little rooms, so he named them cells."
            />
            <Notes
              items={[
                ['Cell', 'The basic structural and functional unit of all living organisms.'],
                ['Cork', 'A light, spongy tissue from the bark of a tree. Its dead cells leave behind empty, box-like compartments.'],
                ['Microscope', 'An instrument that uses lenses to make very small objects look larger. Hooke’s self-designed microscope magnified about 200–300 times.'],
              ]}
            />
          </>
        )}

        {step === 4 && (
          <>
            <h2>The light microscope in your school lab</h2>
            <p className="c21-lead">
              Place a peeled onion slide on the stage, then look at the epidermal cells.
            </p>
            <LabBench
              scopeImg={lightMicroscopeImg}
              viewImg={onionCellsViewImg}
              kind="slide"
              itemName="onion peel slide"
              scopeAlt="Compound light microscope"
              seeText="Onion epidermal cells."
              withObjectives
            />
            <Notes
              items={[
                ['Light microscope', 'Uses visible light and two lenses, an objective and an eyepiece, to magnify. School microscopes use objectives such as 10X and 40X.'],
                ['Onion peel', 'A thin, transparent layer peeled from an onion. It is thin enough for light to pass through, so its cells can be seen.'],
                ['Resolution', 'The clarity of an image: how clearly two close points are seen as separate.'],
                ['Contrast', 'The difference in brightness between different parts of the image.'],
                ['Magnification', 'The number of times larger the image appears than the real object.'],
              ]}
            />
          </>
        )}

        {step === 5 && <Activity />}
      </main>

     <footer className="c21-foot">
  <button
    type="button"
    className="c21-btn is-quiet"
    onClick={() => goTo(step - 1)}
    disabled={step === 1}
  >
    Back
  </button>

  {step < TOTAL ? (
    <button type="button" className="c21-btn" onClick={() => goTo(step + 1)}>
      Next
    </button>
  ) : (
    <button type="button" className="c21-btn" onClick={() => onComplete && onComplete()}>
      Finish 2.1
    </button>
  )}
</footer>
    </div>
  );
}