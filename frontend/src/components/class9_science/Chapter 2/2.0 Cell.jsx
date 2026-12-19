import React, { useState, useRef, useEffect, useCallback } from 'react';
import pugaImage from '../asset/Hot_Spring_in_Puga_-_panoramio.jpg';
import yeastImage from '../asset/Yeast_01.jpg';
import amoebaImage from '../asset/amoeba_microscope.webp';
import humanCellsImage from '../asset/human_body.jpg';
import fishImage from '../asset/Fish_underwater.jpg';
import caco3HotImg from '../asset/images.jpg';
import caco3CoolingImg from '../asset/6S8A0178.jpg';
import caco3CrustImg from '../asset/cava02-1.jpg';
import CellImage from '../asset/cell1.webp';
import TissueImage from '../asset/Tissue.jpg';
import OrganImage from '../asset/organ.webp';
import OrganSystemImage from '../asset/organ_system.jpg';
import HumanImage from '../asset/human.avif';
import './2.0 Cell.css';

const TOTAL_SLIDES = 6;
const REVEAL_THRESHOLD_PERCENT = 23;

const COOLING_STAGES = [
  {
    id: 'hot',
    maxTemp: 95,
    minTemp: 76,
    shortLabel: '1. Hot Water',
    stageLabel: 'Hot Spring Water (76°C–95°C)',
    description:
      'Near-boiling geothermal spring water flows in warm pools before cooling down.',
    image: caco3HotImg,
  },
  {
    id: 'cooling',
    maxTemp: 75,
    minTemp: 60,
    shortLabel: '2. Cooling Crystals',
    stageLabel: 'Cooling Water (60°C–75°C)',
    description:
      'As the water cools, calcium carbonate (CaCO₃) begins crystallising and depositing.',
    image: caco3CoolingImg,
  },
  {
    id: 'crust',
    maxTemp: 59,
    minTemp: 45,
    shortLabel: '3. Final CaCO₃ Look',
    stageLabel: 'Cooled Mineral Deposit (45°C–59°C)',
    description:
      'Cooling down completes the pattern—showing the solid calcium carbonate (CaCO₃) mineral deposit.',
    image: caco3CrustImg,
  },
];

const UNICELLULAR_SPECIMENS = [
  {
    id: 'yeast',
    name: 'Yeast Cells',
    tag: 'Unicellular · 1 Cell Each',
    image: yeastImage,
    detail:
      'Yeast is a single-celled organism—each cell carries out life processes as an independent single cell.',
  },
  {
    id: 'amoeba',
    name: 'Amoeba',
    tag: 'Unicellular · 1 Cell',
    image: amoebaImage,
    detail:
      'An amoeba is a single-celled organism. Its one cell moves, takes in food, and carries out life processes.',
  },
];

const MULTICELLULAR_SPECIMENS = [
  {
    id: 'fish',
    name: 'Fish',
    tag: 'Multicellular',
    image: fishImage,
    detail: 'Fish are multicellular organisms with many cells working together across the body.',
  },
  {
    id: 'human',
    name: 'Human',
    tag: 'Multicellular',
    image: HumanImage,
    detail:
      'Humans are multicellular organisms made of cells grouped into tissues, organs, and organ systems.',
  },
];

const TRAIN_STATIONS = [
  {
    id: 'cell',
    label: 'Cell',
    xPercent: 10,
    summary:
      'A cell is the basic structural and functional unit of life. Every living organism is made up of one or more cells.',
    visualTitle: 'Cell - The Basic Unit of Life',
    visualCaption:
      'Cells contain structures called organelles that perform different functions necessary for life.',
    image: CellImage,
  },
  {
    id: 'tissue',
    label: 'Tissue',
    xPercent: 30,
    summary:
      'A tissue is a group of similar cells that work together to perform a particular function.',
    visualTitle: 'Similar Cells → Tissue',
    visualCaption:
      'For example, muscle tissue consists of muscle cells that work together to produce movement.',
    image: TissueImage,
  },
  {
    id: 'organ',
    label: 'Organ',
    xPercent: 50,
    summary:
      'An Organ is formed when different types of tissues work together to perform a specific function.',
    visualTitle: 'Different Tissues → Organ',
    visualCaption:
      'For example, the stomach contains different tissues that work together to help digest food.',
    image: OrganImage,
  },
  {
    id: 'organ-system',
    label: 'Organ System',
    xPercent: 70,
    summary:
      'An organ system consists of different organs working together to perform an important body function.',
    visualTitle: 'Connected Organs → Organ System',
    visualCaption:
      'The respiratory system includes the nose, trachea, bronchi and lungs. Together, they help us breathe.',
    image: OrganSystemImage,
  },
  {
    id: 'organism',
    label: 'Organism',
    xPercent: 90,
    summary:
      'An organism is a complete living individual. Different organ systems work together to maintain life.',
    visualTitle: 'Complete Living Organism',
    visualCaption:
      'A human is a multicellular organism made up of cells, tissues, organs and organ systems.',
    image: HumanImage,
  },
];

const CHECK_IN_QUESTIONS = [
  {
    id: 'q1',
    question:
      '1. Why are hot springs like Puga Valley in Ladakh studied in relation to the origin of life?',
    answer:
      'High-temperature pools in cold surroundings resemble aspects of early Earth (~3.5 billion years ago), where rapid calcium carbonate formation may have helped protect early organic molecules and aided protective membrane formation.',
  },
  {
    id: 'q2',
    question: '2. How do unicellular organisms (like bacteria or yeast) differ from multicellular ones?',
    answer:
      'Unicellular organisms consist of one single cell, while multicellular organisms (like plants, fish, birds, and humans) are made of many cells working together.',
  },
  {
    id: 'q3',
    question: '3. Even when organised into tissues, organs, and organ systems, what is the cell?',
    answer:
      'The cell remains the fundamental unit of structure and function in all living organisms.',
  },
];
const SLIDE_TITLES = [
  'Puga Valley, Ladakh',
  'Calcium Carbonate (CaCO₃) Formation as Water Cools',
  'Protecting Early Organic Molecules & First Membrane',
  'What Is a Cell?',
  'From Cells to Tissues, Organs & Organ Systems',
  'The Cell Is the Building Block of Life',
];

export default function CellsJourney({ onCompleteChapter2 }) {
  const [slide, setSlide] = useState(1);

  const coverRef = useRef(null);
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const [scratchPercent, setScratchPercent] = useState(0);
  const [hasRevealed, setHasRevealed] = useState(false);

  const [poolTemp, setPoolTemp] = useState(88);

  const [radiationActive, setRadiationActive] = useState({
    uv: false,
    harmful: false,
  });

  const [cellTypeMode, setCellTypeMode] = useState('unicellular');
  const [selectedUnicellularId, setSelectedUnicellularId] = useState('yeast');
  const [selectedMulticellularId, setSelectedMulticellularId] = useState('human');

  const [stationIndex, setStationIndex] = useState(0);
  const [isTrainMoving, setIsTrainMoving] = useState(false);
  const [trainDirection, setTrainDirection] = useState('forward');

  const [openAnswers, setOpenAnswers] = useState({});

  const paintScratchCover = useCallback(() => {
    const cover = coverRef.current;
    const canvas = canvasRef.current;
    if (!cover || !canvas) return;

    const rect = cover.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width || 680));
    const height = Math.max(180, Math.floor(rect.height || 200));
    const ratio = window.devicePixelRatio || 1;

    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#141a16';
    ctx.fillRect(0, 0, width, height);

    setScratchPercent(0);
    setHasRevealed(false);
    lastPointRef.current = null;
  }, []);

  useEffect(() => {
    if (slide === 1) {
      const timer = setTimeout(() => {
        paintScratchCover();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [slide, paintScratchCover]);

  const triggerFullReveal = useCallback(() => {
    setScratchPercent(100);
    setHasRevealed(true);
    drawingRef.current = false;
    lastPointRef.current = null;
  }, []);

  const computeScratchCoverage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || canvas.width === 0 || canvas.height === 0) return;

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let erasedCount = 0;
    const step = 16;
    let sampled = 0;

    for (let i = 3; i < pixels.length; i += 4 * step) {
      sampled += 1;
      if (pixels[i] < 40) {
        erasedCount += 1;
      }
    }

    const pct =
      sampled > 0 ? Math.min(100, Math.round((erasedCount / sampled) * 100)) : 0;
    setScratchPercent(pct);

    if (pct >= REVEAL_THRESHOLD_PERCENT) {
      triggerFullReveal();
    }
  };

  const revealAt = (event) => {
    if (!drawingRef.current || hasRevealed) return;

    const rect = coverRef.current?.getBoundingClientRect();
    const context = canvasRef.current?.getContext('2d');
    if (!rect || !context) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const ratio = window.devicePixelRatio || 1;

    context.save();
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.globalCompositeOperation = 'destination-out';
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = 64;
    context.strokeStyle = 'rgba(0, 0, 0, 1)';

    const prev = lastPointRef.current;
    context.beginPath();
    if (prev) {
      context.moveTo(prev.x, prev.y);
      context.lineTo(x, y);
    } else {
      context.moveTo(x, y);
      context.lineTo(x + 0.01, y + 0.01);
    }
    context.stroke();
    context.restore();

    lastPointRef.current = { x, y };
    computeScratchCoverage();
  };

  const revealAll = (e) => {
    e.stopPropagation();
    triggerFullReveal();
  };

  const toggleRadiation = (key) => {
    setRadiationActive((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const moveTrainToStation = (index) => {
    if (isTrainMoving || index === stationIndex) return;
    if (index < 0 || index >= TRAIN_STATIONS.length) return;

    setTrainDirection(index > stationIndex ? 'forward' : 'reverse');
    setIsTrainMoving(true);
    setStationIndex(index);

    setTimeout(() => {
      setIsTrainMoving(false);
    }, 850);
  };

  const advanceTrain = () => {
    if (stationIndex < TRAIN_STATIONS.length - 1) {
      moveTrainToStation(stationIndex + 1);
    }
  };

  const toggleAnswer = (id) => {
    setOpenAnswers((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleRestart = () => {
    setSlide(1);
    setScratchPercent(0);
    setHasRevealed(false);
    lastPointRef.current = null;
    setPoolTemp(88);
    setRadiationActive({ uv: false, harmful: false });
    setCellTypeMode('unicellular');
    setSelectedUnicellularId('yeast');
    setSelectedMulticellularId('human');
    setStationIndex(0);
    setIsTrainMoving(false);
    setTrainDirection('forward');
    setOpenAnswers({});
  };
  const handleBack = () => {
  if (slide > 1) setSlide((prev) => prev - 1);
};

  const handleContinue = () => {
    if (slide < TOTAL_SLIDES) {
      setSlide((prev) => prev + 1);
    } else if (typeof onCompleteChapter2 === 'function') {
      onCompleteChapter2();
    }
  };

  const activeCoolingStage =
    COOLING_STAGES.find((st) => poolTemp >= st.minTemp && poolTemp <= st.maxTemp) ||
    COOLING_STAGES[0];
  const isFinalCaco3Look = activeCoolingStage.id === 'crust';
  const hasAnyRadiation = radiationActive.uv || radiationActive.harmful;
  const currentStation = TRAIN_STATIONS[stationIndex];
  const activeUni =
    UNICELLULAR_SPECIMENS.find((item) => item.id === selectedUnicellularId) ||
    UNICELLULAR_SPECIMENS[0];
  const activeMulti =
    MULTICELLULAR_SPECIMENS.find((item) => item.id === selectedMulticellularId) ||
    MULTICELLULAR_SPECIMENS[0];

  return (
    <div className="cell-journey-root">
      <div className="cj-stage-card">
 <header className="cj-header">
  <h2 className="cj-main-heading">The Cell: Building Block of Life</h2>

  <div className="cj-sub-heading-line">{SLIDE_TITLES[slide - 1]}</div>

  <nav className="cj-stage-bars" aria-label="Lesson slides">
    {SLIDE_TITLES.map((title, i) => (
      <button
        key={title}
        type="button"
        title={title}
        aria-label={`Go to slide ${i + 1}: ${title}`}
        aria-current={slide === i + 1 ? 'step' : undefined}
        className="cj-stage-bar"
        onClick={() => setSlide(i + 1)}
      >
        <span
          className="cj-stage-bar-fill"
          style={{ background: slide === i + 1 ? '#111111' : '#d1d5db' }}
        />
      </button>
    ))}
  </nav>
</header>
        {slide === 1 && (
          <div className="cj-slide cj-slide-dark">
            <h2 className="cj-dark-question">How could life begin here?</h2>
            <p className="cj-dark-hint">
              Scratch across the cover to reveal ({scratchPercent}% scratched)
            </p>

            <div className="opening-scene">
              <img
                src={pugaImage}
                alt="Puga Valley hot spring in Ladakh"
                className="opening-photo"
              />
              <span className="cj-revealed-label">Puga Valley Hot Spring, Ladakh</span>

              {!hasRevealed && (
                <div
                  ref={coverRef}
                  className="scratch-cover"
                  onPointerDown={(event) => {
                    drawingRef.current = true;
                    lastPointRef.current = null;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    revealAt(event);
                  }}
                  onPointerMove={revealAt}
                  onPointerUp={() => {
                    drawingRef.current = false;
                    lastPointRef.current = null;
                  }}
                  onPointerCancel={() => {
                    drawingRef.current = false;
                    lastPointRef.current = null;
                  }}
                >
                  <canvas ref={canvasRef} className="scratch-canvas" aria-hidden="true" />
                  <button
                    type="button"
                    className="cj-reveal-valley-btn"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={revealAll}
                  >
                    REVEAL THE VALLEY
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {slide === 2 && (
          <div className="cj-slide cj-slide-compact">
            
            <p className="cj-copy">
              Life originated in water. In Puga Valley (Ladakh), warm spring water cools down and
              forms calcium carbonate deposits, while heat-loving unicellular bacteria called
              thermophiles thrive in such environments.
            </p>

            <div className="cj-center-caco3-box">
              <div className="cj-caco3-header-row">
                <span className="cj-panel-label">
                  Spring Temperature: <strong>{poolTemp}°C</strong> · {activeCoolingStage.stageLabel}
                </span>
                <button
                  type="button"
                  className={`cj-final-caco3-btn ${isFinalCaco3Look ? 'active' : ''}`}
                  onClick={() => setPoolTemp(52)}
                >
                  {isFinalCaco3Look ? 'Final CaCO₃ Look Shown' : 'Show Final CaCO₃ Look'}
                </button>
              </div>

              <input
                type="range"
                className="cj-full-slider"
                min="45"
                max="95"
                value={poolTemp}
                onChange={(e) => setPoolTemp(Number(e.target.value))}
                aria-label="Slide to cool down temperature"
              />

              <div className="cj-center-media-frame">
                <img
                  src={activeCoolingStage.image}
                  alt={activeCoolingStage.stageLabel}
                  className="cj-fill-image"
                />
              </div>

              <p className="cj-center-desc">{activeCoolingStage.description}</p>

              <div className="cj-pattern-steps" aria-label="Cooling pattern stages">
                {COOLING_STAGES.map((st) => {
                  const active = st.id === activeCoolingStage.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      className={`cj-pattern-step-btn ${active ? 'active' : ''}`}
                      onClick={() => {
                        if (st.id === 'hot') setPoolTemp(88);
                        if (st.id === 'cooling') setPoolTemp(68);
                        if (st.id === 'crust') setPoolTemp(52);
                      }}
                    >
                      {st.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {slide === 3 && (
          <div className="cj-slide">
            
            <p className="cj-copy">
              Select <strong>UV Radiations</strong> or <strong>Harmful Radiations</strong> to see what
              happens to the early organic molecules.
            </p>

            <div className="cj-three-controls">
              <button
                type="button"
                className={`cj-factor-btn ${radiationActive.uv ? 'on' : ''}`}
                onClick={() => toggleRadiation('uv')}
              >
                <span className="cj-factor-dot uv" />
                <span>UV Radiations</span>
              </button>

              <button
                type="button"
                className={`cj-factor-btn ${radiationActive.harmful ? 'on' : ''}`}
                onClick={() => toggleRadiation('harmful')}
              >
                <span className="cj-factor-dot rad" />
                <span>Harmful Radiations</span>
              </button>
            </div>

            <div className="cj-reaction-stage">
              <div className={`cj-origin-scene ${hasAnyRadiation ? 'rays-falling' : ''}`}>
                <img
                  className="cj-origin-photo"
                  src={caco3CrustImg}
                  alt="Calcium carbonate mineral formation"
                />
                <div className="cj-origin-shade" />

                {radiationActive.uv && (
                  <div className="cj-uv-rays" aria-label="Orange UV radiation rays">
                    {Array.from({ length: 6 }, (_, i) => (
                      <span key={i} style={{ '--ray-delay': `${i * 0.14}s` }} />
                    ))}
                  </div>
                )}

                {radiationActive.harmful && (
                  <div className="cj-other-rays" aria-label="Red harmful radiation rays">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i} style={{ '--ray-delay': `${i * 0.18}s` }} />
                    ))}
                  </div>
                )}

                {hasAnyRadiation && (
                  <div
                    className="cj-structure-shield-membrane"
                    aria-label="Shielding and membrane along mineral structure"
                  >
                    <span>CaCO₃ deposits may have protected molecules</span>
                  </div>
                )}
              </div>

              <div className="cj-reaction-outcome">
                {!hasAnyRadiation && (
                  <p className="cj-outcome-text">
                    Tap <strong>UV Radiations</strong> (orange) or <strong>Harmful Radiations</strong>{' '}
                    (red) above to see what happens to the early organic molecules.
                  </p>
                )}

                {radiationActive.uv && !radiationActive.harmful && (
                  <p className="cj-outcome-text cj-ok">
                    As UV rays reach the CaCO₃ mineral formation, the deposits may have protected
                    early organic molecules from harmful radiation and extreme conditions. They may
                    also have helped form the first protective membrane—the barrier that defines a
                    cell.
                  </p>
                )}

                {radiationActive.harmful && !radiationActive.uv && (
                  <p className="cj-outcome-text cj-ok">
                    As harmful rays reach the CaCO₃ mineral formation, the deposits may have
                    protected early organic molecules from radiation and extreme conditions. They may
                    also have helped form the first protective membrane—the barrier that defines a
                    cell.
                  </p>
                )}

                {radiationActive.uv && radiationActive.harmful && (
                  <p className="cj-outcome-text cj-ok">
                    With both kinds of rays reaching the CaCO₃ mineral formation, the deposits may
                    have protected early organic molecules from radiation and extreme conditions. They
                    may also have helped form the first protective membrane—the barrier that defines a
                    cell.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {slide === 4 && (
          <div className="cj-slide">
            
            <p className="cj-copy">
              A cell is the basic structural and functional unit of life. Some organisms consist of
              one cell (unicellular), while others are made of many cells working together
              (multicellular). Choose a group to explore examples.
            </p>

            <div className="cj-mode-switch">
              <button
                type="button"
                className={`cj-mode-btn ${cellTypeMode === 'unicellular' ? 'active' : ''}`}
                onClick={() => setCellTypeMode('unicellular')}
              >
                Unicellular (One Cell)
              </button>
              <button
                type="button"
                className={`cj-mode-btn ${cellTypeMode === 'multicellular' ? 'active' : ''}`}
                onClick={() => setCellTypeMode('multicellular')}
              >
                Multicellular (Many Cells)
              </button>
            </div>

            {cellTypeMode === 'unicellular' && (
              <div className="cj-sub-block">
                <div className="cj-sub-heading">
                  Unicellular organisms consist of <strong>one cell</strong> (tap an option):
                </div>
                <div className="cj-three-cards">
                  {UNICELLULAR_SPECIMENS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`cj-specimen-card ${
                        selectedUnicellularId === item.id ? 'selected' : ''
                      }`}
                      onClick={() => setSelectedUnicellularId(item.id)}
                    >
                      <div className="cj-specimen-img-wrap">
                        <img src={item.image} alt={item.name} className="cj-fill-image" />
                      </div>
                      <div className="cj-specimen-title">{item.name}</div>
                      <div className="cj-specimen-sub">{item.tag}</div>
                    </button>
                  ))}
                </div>
                <div className="cj-detail-strip">
                  <strong>{activeUni.name}:</strong> {activeUni.detail}
                </div>
              </div>
            )}

            {cellTypeMode === 'multicellular' && (
              <div className="cj-sub-block">
                <div className="cj-sub-heading">
                  Multicellular organisms are made of <strong>many cells</strong> (tap an option):
                </div>
                <div className="cj-three-cards">
                  {MULTICELLULAR_SPECIMENS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`cj-specimen-card ${
                        selectedMulticellularId === item.id ? 'selected' : ''
                      }`}
                      onClick={() => setSelectedMulticellularId(item.id)}
                    >
                      <div className="cj-specimen-img-wrap">
                        <img
                          src={item.image}
                          alt={item.name}
                          className={`cj-specimen-fit ${
                            item.id === 'fish' ? 'cj-fish-fit' : 'cj-human-fit'
                          }`}
                        />
                      </div>
                      <div className="cj-specimen-title">{item.name}</div>
                      <div className="cj-specimen-sub">{item.tag}</div>
                    </button>
                  ))}
                </div>
                <div className="cj-detail-strip">
                  <strong>{activeMulti.name}:</strong> {activeMulti.detail}
                </div>
              </div>
            )}
          </div>
        )}
                {slide === 5 && (
          <div className="cj-slide">
            
            
            <p className="cj-copy">
              Similar cells form tissues; different tissues form organs; and organs work together
              in organ systems, such as the respiratory system. Select a station to follow the
              organisation from one cell to a whole organism.
            </p>

            <div className="cj-train-controls">
              <button
                type="button"
                className="cj-train-go-btn"
                onClick={advanceTrain}
                disabled={stationIndex >= TRAIN_STATIONS.length - 1 || isTrainMoving}
              >
                {stationIndex >= TRAIN_STATIONS.length - 1
                  ? 'Reached Organism'
                  : isTrainMoving
                  ? 'Train Moving...'
                  : 'Move Train to Next Station'}
              </button>
            </div>

            <div className="cj-track-container">
              <svg className="cj-track-svg" aria-hidden="true">
                <defs>
                  <pattern id="cj-sleeper-pattern" width="12" height="6" patternUnits="userSpaceOnUse">
                    <rect x="2" y="0" width="7" height="6" rx="1" fill="#a8845c" />
                  </pattern>
                </defs>
                <rect x="2%" y="60" width="96%" height="6" fill="url(#cj-sleeper-pattern)" />
                <rect x="2%" y="55" width="96%" height="5" rx="2" fill="#64748b" />
                {TRAIN_STATIONS.map((st, idx) => (
                  <line
                    key={st.id}
                    x1={`${st.xPercent}%`}
                    x2={`${st.xPercent}%`}
                    y1="66"
                    y2="84"
                    stroke={idx <= stationIndex ? '#10b981' : '#cbd5e1'}
                    strokeWidth="2"
                  />
                ))}
              </svg>

              <div
                className={`cj-train-marker ${isTrainMoving ? 'moving' : ''} ${
                  trainDirection === 'reverse' ? 'reverse' : ''
                }`}
                style={{ left: `${currentStation.xPercent}%` }}
                aria-label={`Metro at ${currentStation.label} station`}
              >
                <svg className="cj-train-icon" viewBox="0 0 160 52" aria-hidden="true">
                  <path d="M70 8 L78 2 L86 8 M73 2 H83" stroke="#334155" strokeWidth="2" fill="none" />
                  <path
                    d="M6 14 Q6 8 12 8 H138 Q150 8 156 22 L158 36 Q158 40 154 40 H10 Q6 40 6 36 Z"
                    fill="#0f766e"
                    stroke="#134e4a"
                    strokeWidth="2"
                  />
                  <rect x="7" y="30" width="149" height="4" fill="#fbbf24" />
                  {[14, 40, 66, 92].map((x) => (
                    <rect key={x} x={x} y="14" width="20" height="12" rx="2" fill="#e0f2fe" stroke="#134e4a" strokeWidth="1" />
                  ))}
                  <path d="M118 14 H136 Q143 15 147 25 H118 Z" fill="#bae6fd" stroke="#134e4a" strokeWidth="1" />
                  <circle cx="153" cy="27" r="2.5" fill="#fef08a" />
                  {[28, 44, 112, 128].map((x) => (
                    <g key={x}>
                      <g className="cj-train-wheel">
                        <circle cx={x} cy="44" r="5" fill="#263746" stroke="#94a3b8" strokeWidth="1.5" />
                        <line x1={x - 4} y1="44" x2={x + 4} y2="44" stroke="#cbd5e1" strokeWidth="1.5" />
                      </g>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="cj-stations-row">
                {TRAIN_STATIONS.map((st, idx) => {
                  const isRevealed = idx <= stationIndex;
                  const isCurrent = idx === stationIndex;

                  return (
                    <button
                      type="button"
                      key={st.id}
                      className={`cj-station-node ${isRevealed ? 'revealed' : ''} ${
                        isCurrent ? 'current' : ''
                      }`}
                      style={{ left: `${st.xPercent}%` }}
                      onClick={() => moveTrainToStation(idx)}
                      disabled={isTrainMoving}
                      aria-pressed={isCurrent}
                    >
                      <span className="cj-station-dot" />
                      <span className="cj-station-name">{st.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="cj-station-reveal-card">
              <div className="cj-station-info">
                <span className="cj-station-pill">{currentStation.label}</span>
                <p>{currentStation.summary}</p>
              </div>
              <div className="cj-station-visual">
                <div className="cj-station-image">
                  <img
                    src={currentStation.image}
                    alt={currentStation.label}
                    className={`cj-station-main-image ${
                      currentStation.id === 'organ-system' ||
                      currentStation.id === 'organism'
                        ? 'contain-image'
                        : 'cover-image'
                    }`}
                  />
                </div>
                <div className="cj-station-description">
                  <div className="cj-diagram-title">{currentStation.visualTitle}</div>
                  <div className="cj-diagram-sub">{currentStation.visualCaption}</div>
                </div>
              </div>
            </div>
          </div>
        )}

       
        {slide === 6 && (
          <div className="cj-slide">
            
           
            <p className="cj-copy">
              <strong>Journey Recap:</strong> From water and hot-spring settings like Puga Valley with
              calcium carbonate formation, to protection of early organic molecules and membrane
              formation, to unicellular and multicellular life and stations from cell to
              organism—the cell remains the fundamental unit of structure and function in living
              organisms.
            </p>

            <div className="cj-questions-list">
              {CHECK_IN_QUESTIONS.map((item) => {
                const shown = Boolean(openAnswers[item.id]);
                return (
                  <div key={item.id} className="cj-qa-item">
                    <div className="cj-qa-top">
                      <span className="cj-qa-q">{item.question}</span>
                      <button
                        type="button"
                        className="cj-toggle-ans-btn"
                        onClick={() => toggleAnswer(item.id)}
                      >
                        {shown ? 'Hide Answer' : 'Show Answer'}
                      </button>
                    </div>
                    {shown && <div className="cj-qa-a">{item.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

    <footer className="cj-footer">
  <button
    type="button"
    className="cj-btn cj-btn-secondary"
    onClick={handleBack}
    disabled={slide === 1}
  >
    Back
  </button>

  <button type="button" className="cj-btn cj-btn-primary" onClick={handleContinue}>
    {slide === TOTAL_SLIDES ? 'Finish' : 'Next'}
  </button>
</footer>
      </div>
    </div>
  );
}