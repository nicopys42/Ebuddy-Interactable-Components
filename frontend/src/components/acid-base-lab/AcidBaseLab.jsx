import React, { useMemo, useState } from 'react';
import {
  Beaker,
  Check,
  ChevronRight,
  FlaskConical,
  Pipette,
  RotateCcw,
  Droplets,
  Info,
} from 'lucide-react';
import './AcidBaseLab.css';

const SUBSTANCES = [
  { id: 'lemon', name: 'Lemon juice', detail: 'Citrus juice', kind: 'acidic', liquid: '#E8C94B' },
  { id: 'vinegar', name: 'Vinegar', detail: 'Kitchen vinegar', kind: 'acidic', liquid: '#E7D9B6' },
  { id: 'soap', name: 'Soap solution', detail: 'Diluted soap', kind: 'basic', liquid: '#C7DDE8' },
  { id: 'salt', name: 'Salt solution', detail: 'Salt dissolved in water', kind: 'neutral', liquid: '#DCE8EC' },
  { id: 'water', name: 'Water', detail: 'Clean water', kind: 'neutral', liquid: '#B9DCEB' },
];

const STRIPS = [
  { id: 'red', label: 'Red litmus', original: 'red', className: 'red' },
  { id: 'blue', label: 'Blue litmus', original: 'blue', className: 'blue' },
];

function outcomeFor(kind, stripId) {
  if (kind === 'acidic' && stripId === 'blue') return 'red';
  if (kind === 'basic' && stripId === 'red') return 'blue';
  return stripId;
}

function PaperStrip({ strip, result, tested, onClick, onDrop, draggable }) {
  const changed = result && result !== strip.original;
  return (
    <button
      type="button"
      className={`lab-paper-test ${strip.className} ${tested ? 'is-tested' : ''}`}
      onClick={onClick}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
      aria-label={`${strip.label}${tested ? `, observed ${result}` : ', not tested yet'}`}
      aria-pressed={tested}
    >
      <span className="paper-label">{strip.label}</span>
      <span className={`litmus-paper ${strip.className} ${tested ? `result-${result}` : ''}`}>
        <span className="paper-fibre fibre-one" />
        <span className="paper-fibre fibre-two" />
        <span className="paper-wet-tip" />
      </span>
      <span className="paper-status">
        {tested ? <><Check size={13} /> Tested · {result === 'red' ? 'Red' : 'Blue'}</> : 'Tap to test'}
      </span>
      {changed && <span className="paper-change-note">Colour changed</span>}
    </button>
  );
}

function SampleBeaker({ substance, compact = false }) {
  return (
    <div className={`sample-beaker ${compact ? 'compact' : ''}`} aria-hidden="true">
      <div className="beaker-rim" />
      <div className="beaker-glass">
        <div className="beaker-liquid" style={{ backgroundColor: substance.liquid }} />
        <div className="beaker-glint" />
        <div className="beaker-measure measure-one" />
        <div className="beaker-measure measure-two" />
      </div>
      <div className="beaker-base" />
    </div>
  );
}

export default function AcidBaseLab() {
  const [selectedId, setSelectedId] = useState(null);
  const [dropperFilled, setDropperFilled] = useState(false);
  const [tested, setTested] = useState({});
  const [notice, setNotice] = useState('Choose a substance to begin your experiment.');

  const selected = useMemo(
    () => SUBSTANCES.find((item) => item.id === selectedId) || null,
    [selectedId],
  );

  const completed = Boolean(selected && tested.red && tested.blue);
  // Classify from the two observed strip colours, not from the sample's hidden answer.
  const observedKind = tested.blue === 'red' ? 'acidic' : tested.red === 'blue' ? 'basic' : 'neutral';
  const resultLabel = observedKind === 'acidic' ? 'Acidic' : observedKind === 'basic' ? 'Basic' : 'Neutral';

  function chooseSubstance(id) {
    const next = SUBSTANCES.find((item) => item.id === id);
    setSelectedId(id);
    setDropperFilled(false);
    setTested({});
    setNotice(`${next.name} selected. Collect a sample with the dropper.`);
  }

  function collectSample() {
    if (!selected) {
      setNotice('Select a substance before collecting a sample.');
      return;
    }
    setDropperFilled(true);
    setNotice(`Dropper filled with ${selected.name.toLowerCase()}. Choose either litmus strip to test.`);
  }

  function applySample(stripId) {
    if (!selected) {
      setNotice('Select a substance first.');
      return;
    }
    if (!dropperFilled) {
      setNotice('Collect a sample with the dropper first.');
      return;
    }
    if (tested[stripId]) {
      setNotice(`${stripId === 'red' ? 'Red' : 'Blue'} litmus has already been tested. Try the other strip.`);
      return;
    }
    const observed = outcomeFor(selected.kind, stripId);
    setTested((current) => ({ ...current, [stripId]: observed }));
    setDropperFilled(false);
    const stripName = stripId === 'red' ? 'Red' : 'Blue';
    setNotice(`${stripName} litmus tested. ${observed === stripId ? 'The paper kept its original colour.' : `The paper turned ${observed}.`}`);
  }

  function handleStripDrop(stripId, event) {
    event.preventDefault();
    if (event.dataTransfer.getData('text/plain') === 'filled-dropper') applySample(stripId);
  }

  function resetLab() {
    setSelectedId(null);
    setDropperFilled(false);
    setTested({});
    setNotice('Experiment reset. Choose a substance to begin again.');
  }

  return (
    <section className="acid-lab" aria-labelledby="acid-lab-title">
      <header className="acid-lab-header">
        <div>
          <div className="acid-lab-eyebrow"><FlaskConical size={14} /> CLASS 7 SCIENCE · CHAPTER 2</div>
          <h1 id="acid-lab-title">Acid–Base Testing Lab</h1>
          <p>Test substances with red and blue litmus paper. Observe what changes — and what stays the same.</p>
        </div>
        <button type="button" className="lab-reset-button" onClick={resetLab}>
          <RotateCcw size={14} /> Reset experiment
        </button>
      </header>

      <div className="lab-instructions" aria-label="Experiment steps">
        <span className={selected ? 'step done' : 'step active'}><b>1</b> Select sample</span>
        <ChevronRight size={14} />
        <span className={dropperFilled ? 'step active' : selected ? 'step' : 'step'}><b>2</b> Collect liquid</span>
        <ChevronRight size={14} />
        <span className={tested.red || tested.blue ? 'step active' : 'step'}><b>3</b> Test both strips</span>
        <ChevronRight size={14} />
        <span className={completed ? 'step done' : 'step'}><b>4</b> Observe result</span>
      </div>

      <div className="lab-main-grid">
        <aside className="substance-panel">
          <div className="lab-section-heading">
            <div><span className="section-kicker">01 / SAMPLE TRAY</span><h2>Choose a substance</h2></div>
            <span className="substance-count">5 samples</span>
          </div>
          <div className="substance-list">
            {SUBSTANCES.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`substance-option ${selectedId === item.id ? 'selected' : ''}`}
                onClick={() => chooseSubstance(item.id)}
                aria-pressed={selectedId === item.id}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  if (event.dataTransfer.getData('text/plain') === 'dropper-to-sample' && selectedId === item.id) {
                    collectSample();
                  }
                }}
              >
                <SampleBeaker substance={item} compact />
                <span className="substance-copy"><strong>{item.name}</strong><small>{item.detail}</small></span>
                {selectedId === item.id && <Check className="substance-check" size={16} />}
              </button>
            ))}
          </div>
          <p className="tray-hint"><Info size={13} /> The sample type is hidden until both tests are complete.</p>
        </aside>

        <section className="workbench-panel" aria-label="Experiment workbench">
          <div className="lab-section-heading">
            <div><span className="section-kicker">02 / WORKBENCH</span><h2>Run the test</h2></div>
            <span className="bench-live"><span /> Experiment area</span>
          </div>

          <div className="bench-stage">
            <div className="bench-sample">
              <span className="object-caption">SELECTED SAMPLE</span>
              {selected ? (
                <>
                  <SampleBeaker substance={selected} />
                  <strong>{selected.name}</strong>
                </>
              ) : (
                <div className="empty-beaker"><Beaker size={34} strokeWidth={1.3} /><span>No sample selected</span></div>
              )}
            </div>

            <div className="bench-action">
              <span className="object-caption">SAMPLE DROPPER</span>
              <button
                type="button"
                className={`dropper-control ${dropperFilled ? 'filled' : ''}`}
                onClick={collectSample}
                draggable={Boolean(selected)}
                onDragStart={(event) => {
                  if (!selected) {
                    event.preventDefault();
                    return;
                  }
                  event.dataTransfer.setData('text/plain', dropperFilled ? 'filled-dropper' : 'dropper-to-sample');
                  event.dataTransfer.effectAllowed = 'copy';
                }}
                aria-label={dropperFilled ? 'Filled dropper. Drag or click a litmus strip to apply sample' : 'Collect sample with dropper'}
              >
                <span className="dropper-cap" />
                <span className="dropper-tube"><span className="dropper-liquid" /></span>
                <span className="dropper-tip" />
                {dropperFilled && <span className="dropper-drop" />}
              </button>
              <button type="button" className="collect-button" onClick={collectSample} disabled={!selected}>
                <Pipette size={14} /> {dropperFilled ? 'Dropper filled' : 'Collect sample'}
              </button>
              <span className="drag-hint">Drag dropper to sample to collect, then to a strip. Clicking works too.</span>
            </div>

            <div className="bench-strips">
              <span className="object-caption">LITMUS TESTS</span>
              <div className="strip-stack">
                {STRIPS.map((strip) => (
                  <PaperStrip
                    key={strip.id}
                    strip={strip}
                    result={tested[strip.id]}
                    tested={Boolean(tested[strip.id])}
                    onClick={() => applySample(strip.id)}
                    onDrop={(event) => handleStripDrop(strip.id, event)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className={`lab-feedback ${completed ? 'complete' : ''}`} role="status" aria-live="polite">
            <span className="feedback-mark">{completed ? <Check size={16} /> : <Droplets size={16} />}</span>
            <span>{completed ? 'Both tests are complete. Your observation is ready below.' : notice}</span>
          </div>
        </section>
      </div>

      <section className="observation-panel" aria-labelledby="observation-title">
        <div className="observation-heading">
          <div><span className="section-kicker">03 / OBSERVATION</span><h2 id="observation-title">Record what you observe</h2></div>
          <span className="observation-progress">{Number(Boolean(tested.red)) + Number(Boolean(tested.blue))} of 2 tests</span>
        </div>
        <div className="observation-table-wrap">
          <table className="observation-table">
            <thead><tr><th>Litmus paper</th><th>Original colour</th><th>Observed colour</th><th>Test status</th></tr></thead>
            <tbody>
              {STRIPS.map((strip) => (
                <tr key={strip.id}>
                  <td><span className={`mini-paper ${strip.className}`} />{strip.label}</td>
                  <td>{strip.original === 'red' ? 'Red' : 'Blue'}</td>
                  <td>{tested[strip.id] ? (tested[strip.id] === 'red' ? 'Red' : 'Blue') : '—'}</td>
                  <td>{tested[strip.id] ? <span className="tested-label"><Check size={12} /> Tested</span> : <span className="pending-label">Not tested</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {completed ? (
          <div className="final-result">
            <div className="result-symbol"><Check size={20} /></div>
            <div><span className="section-kicker">EXPERIMENT RESULT</span><h3>{selected.name} is {resultLabel.toLowerCase()}.</h3>
              <p>{observedKind === 'acidic'
                ? 'Acids turn blue litmus paper red. Red litmus stays red, so the blue strip is the one that changes.'
                : observedKind === 'basic'
                  ? 'Bases turn red litmus paper blue. Blue litmus stays blue, so the red strip is the one that changes.'
                  : 'Neutral substances do not change either litmus colour. Red litmus stays red and blue litmus stays blue.'}</p>
            </div>
          </div>
        ) : (
          <p className="result-locked"><Info size={14} /> Complete both litmus tests to reveal the classification and explanation.</p>
        )}
      </section>
      <footer className="lab-footnote">Use a fresh sample for each strip. This virtual experiment models the standard litmus test observations.</footer>
    </section>
  );
}
