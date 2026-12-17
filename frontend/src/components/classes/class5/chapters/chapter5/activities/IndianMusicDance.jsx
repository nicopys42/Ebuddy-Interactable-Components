
import React, { useMemo, useState } from "react";
import "./IndianMusicDance.css";

const stages = ["Festival", "Explore", "Instruments", "Music", "Dance", "Play", "Create", "Quiz"];

const drums = [
  { name: "Pakhawaj", shape: "barrel", tone: "Deep, resonant drum", family: "Drum" },
  { name: "Dhama", shape: "cylinder", tone: "A traditional drum", family: "Drum" },
  { name: "Khanjira", shape: "frame", tone: "A small frame drum", family: "Drum" },
  { name: "Dhol", shape: "barrel", tone: "A familiar festive drum", family: "Drum" },
  { name: "Mridangam", shape: "barrel", tone: "Used in Carnatic music", family: "Carnatic music" },
  { name: "Dholak", shape: "barrel", tone: "A double-sided hand drum", family: "Drum" },
  { name: "Thavil", shape: "cylinder", tone: "A traditional percussion instrument", family: "Drum" },
  { name: "Idakka", shape: "hourglass", tone: "An hourglass-shaped drum", family: "Drum" },
  { name: "Khol", shape: "barrel", tone: "A traditional drum", family: "Drum" },
  { name: "Nagara", shape: "kettle", tone: "A pair of kettle-shaped drums", family: "Drum" },
  { name: "Tabla", shape: "pair", tone: "A pair of hand drums", family: "Drum" },
];

const instruments = [
  {
    name: "Mridangam",
    kind: "Percussion",
    tradition: "Carnatic music",
    detail: "The textbook gives the mridangam as an example of an instrument used in Carnatic music.",
    visual: "drum",
  },
  {
    name: "Sitar",
    kind: "String instrument",
    tradition: "Hindustani music",
    detail: "The sitar is one of the examples of instruments used in Hindustani music.",
    visual: "sitar",
  },
  {
    name: "Shehnai",
    kind: "Wind instrument",
    tradition: "Hindustani music",
    detail: "The shehnai is another example of an instrument used in Hindustani music.",
    visual: "shehnai",
  },
];

const quiz = [
  {
    q: "What are music and dance ways of doing?",
    options: ["Celebrating, praying, sharing stories and bringing people together", "Only exercising", "Only competing"],
    answer: 0,
    why: "The textbook explains that music and dance help people celebrate, pray, share stories and come together.",
  },
  {
    q: "What shapes the rhythm and sound of drums in different regions?",
    options: ["Only their colour", "Local culture, traditions and materials", "Only their size"],
    answer: 1,
    why: "The textbook says that each drum has its own rhythm and sound, shaped by local culture, traditions and materials.",
  },
  {
    q: "Which instrument is mentioned in Carnatic music?",
    options: ["Sitar", "Shehnai", "Mridangam"],
    answer: 2,
    why: "Mridangam is the textbook's example for Carnatic music.",
  },
  {
    q: "Which two instruments are mentioned in Hindustani music?",
    options: ["Sitar and Shehnai", "Dhol and Dholak", "Tabla and Thavil"],
    answer: 0,
    why: "The textbook mentions sitar and shehnai as examples in Hindustani music.",
  },
  {
    q: "Where have different dance forms originated?",
    options: ["Only one state", "Different states", "Only outside India"],
    answer: 1,
    why: "The textbook explains that different dance forms have originated from different states.",
  },
  {
    q: "What does Activity 7 ask students to do?",
    options: ["Make a costume", "Mark states where dance forms originated", "Write a song"],
    answer: 1,
    why: "Activity 7 asks students, under teacher guidance, to identify and mark the states on a map.",
  },
  {
    q: "What does the textbook ask us to try making?",
    options: ["An instrument from locally available materials", "A stage", "A musical recording studio"],
    answer: 0,
    why: "The Write activity asks students to try making a musical instrument from locally available materials.",
  },
];

function DrumIllustration({ shape = "barrel", small = false }) {
  return (
    <div className={`imd-drum-visual ${shape} ${small ? "small" : ""}`} aria-hidden="true">
      <div className="imd-drum-body">
        <span className="imd-drum-head left" />
        <span className="imd-drum-head right" />
        <span className="imd-drum-band band-one" />
        <span className="imd-drum-band band-two" />
        <span className="imd-drum-rope rope-one" />
        <span className="imd-drum-rope rope-two" />
      </div>
      <span className="imd-drum-stick stick-one" />
      <span className="imd-drum-stick stick-two" />
      <span className="imd-sound-wave wave-one" />
      <span className="imd-sound-wave wave-two" />
    </div>
  );
}

function SitarIllustration() {
  return (
    <div className="imd-sitar" aria-label="Stylised sitar illustration">
      <div className="imd-sitar-gourd" />
      <div className="imd-sitar-neck">
        <span className="imd-sitar-string" />
        <span className="imd-sitar-fret f1" />
        <span className="imd-sitar-fret f2" />
        <span className="imd-sitar-fret f3" />
        <span className="imd-sitar-fret f4" />
        <span className="imd-sitar-fret f5" />
        <span className="imd-sitar-peg" />
      </div>
      <div className="imd-sitar-bridge" />
    </div>
  );
}

function ShehnaiIllustration() {
  return (
    <div className="imd-shehnai" aria-label="Stylised shehnai illustration">
      <div className="imd-shehnai-pipe">
        <span className="imd-shehnai-hole h1" />
        <span className="imd-shehnai-hole h2" />
        <span className="imd-shehnai-hole h3" />
        <span className="imd-shehnai-hole h4" />
        <span className="imd-shehnai-bell" />
      </div>
      <span className="imd-shehnai-note note-a">♪</span>
      <span className="imd-shehnai-note note-b">♫</span>
    </div>
  );
}

function InstrumentVisual({ type }) {
  if (type === "sitar") return <SitarIllustration />;
  if (type === "shehnai") return <ShehnaiIllustration />;
  return <DrumIllustration shape="barrel" />;
}

function Dancer({ variant = "one" }) {
  return (
    <div className={`imd-dancer ${variant}`} aria-hidden="true">
      <div className="imd-dancer-shadow" />
      <div className="imd-dancer-head">
        <span className="imd-dancer-hair" />
        <span className="imd-dancer-eye eye-one" />
        <span className="imd-dancer-eye eye-two" />
        <span className="imd-dancer-smile" />
    </div>
      <div className="imd-dancer-neck" />
      <div className="imd-dancer-torso" />
      <div className="imd-dancer-skirt">
        <span />
        <span />
        <span />
      </div>
      <div className="imd-dancer-arm arm-left" />
      <div className="imd-dancer-arm arm-right" />
      <div className="imd-dancer-leg leg-left" />
      <div className="imd-dancer-leg leg-right" />
      <span className="imd-dancer-jewel jewel-one" />
      <span className="imd-dancer-jewel jewel-two" />
    </div>
  );
}

function Progress({ stage }) {
  return (
    <div className="imd-progress">
      <div style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
    </div>
  );
}

export default function IndianMusicDance() {
  const [stage, setStage] = useState(0);
  const [selectedInstrument, setSelectedInstrument] = useState("Mridangam");
  const [selectedDrum, setSelectedDrum] = useState(null);
  const [showDrumFacts, setShowDrumFacts] = useState(false);
  const [musicAnswer, setMusicAnswer] = useState({});
  const [danceChoice, setDanceChoice] = useState("");
  const [danceReflection, setDanceReflection] = useState("");
  const [mapNotes, setMapNotes] = useState("");
  const [rhythm, setRhythm] = useState([]);
  const [rhythmPlayed, setRhythmPlayed] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [craftType, setCraftType] = useState("shaker");
  const [craftName, setCraftName] = useState("My Rhythm Maker");
  const [craftDone, setCraftDone] = useState(false);

  const score = useMemo(
    () => quiz.filter((q, i) => quizAnswers[i] === q.answer).length,
    [quizAnswers]
  );

  const next = () => setStage((s) => Math.min(s + 1, stages.length - 1));
  const back = () => setStage((s) => Math.max(s - 1, 0));

  const addBeat = (beat) => {
    setRhythm((prev) => [...prev, beat].slice(-12));
    setRhythmPlayed(false);
  };

  const clearRhythm = () => {
    setRhythm([]);
    setRhythmPlayed(false);
  };

  const playRhythm = () => {
    if (rhythm.length) setRhythmPlayed(true);
  };

  const restart = () => {
    setStage(0);
    setSelectedInstrument("Mridangam");
    setSelectedDrum(null);
    setShowDrumFacts(false);
    setMusicAnswer({});
    setDanceChoice("");
    setDanceReflection("");
    setMapNotes("");
    setRhythm([]);
    setRhythmPlayed(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setCraftDone(false);
  };

  return (
    <main className="imd-lesson">
      <div className="imd-decoration deco-one" />
      <div className="imd-decoration deco-two" />

      <header className="imd-header">
        <div className="imd-brand">
          <div className="imd-brand-mark">
            <span />
            <span />
            <span />
          </div>
          <div>
            <span className="imd-eyebrow">CLASS 5 • OUR VIBRANT COUNTRY</span>
            <h1>Indian Music & Dance Forms</h1>
          </div>
        </div>
        <span className="imd-counter">{stage + 1} / {stages.length}</span>
      </header>

      <Progress stage={stage} />

      <nav className="imd-nav">
        {stages.map((name, i) => (
          <button
            key={name}
            type="button"
            onClick={() => setStage(i)}
            className={`${stage === i ? "active" : ""} ${stage > i ? "done" : ""}`}
          >
            <span>{stage > i ? "✓" : i + 1}</span>
            <small>{name}</small>
          </button>
        ))}
      </nav>

      <section className="imd-content" key={stage}>
        {stage === 0 && (
          <div className="imd-festival">
            <div className="imd-festival-scene">
              <div className="imd-stage-lights">
                <i /><i /><i /><i /><i />
              </div>
              <div className="imd-festival-title">
                <span>WELCOME TO</span>
                <strong>THE RHYTHM OF INDIA</strong>
                <small>A celebration of music, dance and togetherness</small>
              </div>
              <div className="imd-festival-art">
                <div className="imd-music-notes">
                  <span>♪</span><span>♫</span><span>♬</span><span>♪</span>
                </div>
                <Dancer variant="one" />
                <DrumIllustration shape="barrel" />
                <Dancer variant="two" />
              </div>
              <div className="imd-stage-floor" />
              <div className="imd-stage-lamp lamp-left" />
              <div className="imd-stage-lamp lamp-right" />
            </div>
            <div className="imd-festival-copy">
              <span className="imd-kicker">A MUSICAL JOURNEY ACROSS INDIA</span>
              <h2>
                Hear the rhythm.
                <br />
                <span>Feel the celebration!</span>
              </h2>
              <p>
                Have you heard a drum being played? Have you watched people
                dance to music? India's music and dance are full of different
                rhythms, sounds and stories. Let's discover them!
              </p>
              <div className="imd-learning-points">
                <span>Explore traditional instruments</span>
                <span>Discover music and dance</span>
                <span>Create your own rhythm</span>
              </div>
              <button className="imd-primary" onClick={next}>Enter the festival <b>→</b></button>
            </div>
          </div>
        )}

        {stage === 1 && (
          <div className="imd-section">
            <div className="imd-heading">
              <span className="imd-kicker">FIRST, LET'S UNDERSTAND</span>
              <h2>Music and dance bring people together</h2>
              <p>
                Music and dance are important art forms in India. They are
                ways of celebrating, praying, sharing stories and bringing
                people together.
              </p>
            </div>

            <div className="imd-purpose-grid">
              <article className="imd-purpose-card celebration">
                <div className="imd-purpose-art">
                  <div className="imd-torans"><i /><i /><i /><i /><i /></div>
                  <div className="imd-celebration-lights"><i /><i /><i /></div>
                  <div className="imd-purpose-ribbon">CELEBRATE</div>
                </div>
                <h3>Celebrating</h3>
                <p>Music and dance add joy to celebrations.</p>
              </article>
              <article className="imd-purpose-card prayer">
                <div className="imd-purpose-art">
                  <div className="imd-prayer-glow" />
                  <div className="imd-prayer-lamp"><span /></div>
                  <div className="imd-prayer-rings" />
                </div>
                <h3>Praying</h3>
                <p>Music and dance can also be part of prayer.</p>
              </article>
              <article className="imd-purpose-card stories">
                <div className="imd-purpose-art">
                  <div className="imd-story-scroll"><span>♫</span><i /><i /><i /></div>
                  <div className="imd-story-stars">✦ ✧ ✦</div>
                </div>
                <h3>Sharing stories</h3>
                <p>Art forms help people share stories and ideas.</p>
              </article>
              <article className="imd-purpose-card together">
                <div className="imd-purpose-art">
                  <div className="imd-together-circle"><i /><i /><i /><i /></div>
                  <div className="imd-together-thread" />
                </div>
                <h3>Bringing people together</h3>
                <p>People connect through shared music and dance.</p>
              </article>
            </div>

            <div className="imd-insight">
              <div className="imd-insight-mark">♪</div>
              <div>
                <strong>Many rhythms, one vibrant country</strong>
                <p>
                  Different regions have different art forms. Each region
                  adds its own colours and traditions to India's cultural life.
                </p>
              </div>
            </div>
          </div>
        )}

        {stage === 2 && (
          <div className="imd-section">
            <div className="imd-heading">
              <span className="imd-kicker">EXPLORE • INDIAN DRUMS</span>
              <h2>Every drum has its own rhythm!</h2>
              <p>
                A drum may look and sound different in different parts of
                India. Its rhythm and sound are shaped by local culture,
                traditions and materials. Select an instrument to explore it.
              </p>
            </div>

            <div className="imd-instrument-showcase">
              <div className="imd-featured-instrument">
                <div className="imd-featured-orbit orbit-a" />
                <div className="imd-featured-orbit orbit-b" />
                <DrumIllustration shape={drums.find((d) => d.name === selectedDrum)?.shape || "barrel"} />
                <span className="imd-featured-caption">INDIAN DRUM COLLECTION</span>
              </div>
              <div className="imd-featured-info">
                <span className="imd-kicker">INSTRUMENT SPOTLIGHT</span>
                <h3>{selectedDrum || "Choose a drum"}</h3>
                <p>
                  {selectedDrum
                    ? drums.find((d) => d.name === selectedDrum)?.tone
                    : "Choose any drum from the collection to learn its name."}
                </p>
                <p className="imd-muted">
                  Notice how instruments can differ in shape, size and
                  construction. The textbook introduces these as examples
                  of Indian drums.
                </p>
                {selectedDrum && (
                  <span className="imd-instrument-tag">
                    {drums.find((d) => d.name === selectedDrum)?.family}
                  </span>
                )}
              </div>
            </div>

            <h3 className="imd-subtitle">Explore all 11 drums</h3>
            <div className="imd-drum-grid">
              {drums.map((drum) => (
                <button
                  type="button"
                  key={drum.name}
                  className={`imd-drum-card ${selectedDrum === drum.name ? "selected" : ""}`}
                  onClick={() => {
                    setSelectedDrum(drum.name);
                    setShowDrumFacts(true);
                  }}
                >
                  <div className="imd-drum-card-art">
                    <DrumIllustration shape={drum.shape} small />
                  </div>
                  <strong>{drum.name}</strong>
                  <span>{selectedDrum === drum.name ? "Selected ✓" : "Explore →"}</span>
                </button>
              ))}
            </div>

            {showDrumFacts && selectedDrum && (
              <div className="imd-insight">
                <div className="imd-insight-mark">♪</div>
                <div>
                  <strong>{selectedDrum}</strong>
                  <p>
                    {drums.find((d) => d.name === selectedDrum)?.tone}.
                    The textbook includes this instrument in its Indian drums
                    collection.
                  </p>
                </div>
              </div>
            )}

            <div className="imd-teacher-note">
              <strong>Listen and observe!</strong>
              <p>
                Your teacher can play different types of music and invite
                everyone to identify the dance forms and musical instruments.
                Try to notice how each rhythm sounds different.
              </p>
            </div>
          </div>
        )}

        {stage === 3 && (
          <div className="imd-section">
            <div className="imd-heading">
              <span className="imd-kicker">MUSIC EXPLORER</span>
              <h2>Different music, different instruments</h2>
              <p>
                We use a variety of musical instruments for different types
                of music. Explore the three examples given in your textbook.
              </p>
            </div>

            <div className="imd-music-tabs">
              {instruments.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  className={selectedInstrument === item.name ? "active" : ""}
                  onClick={() => setSelectedInstrument(item.name)}
                >
                  {item.name}
                </button>
              ))}
            </div>

            {instruments.filter((item) => item.name === selectedInstrument).map((item) => (
              <div className="imd-music-feature" key={item.name}>
                <div className={`imd-music-art ${item.visual}`}>
                  <div className="imd-music-glow" />
                  <InstrumentVisual type={item.visual} />
                  <div className="imd-note-cloud"><span>♪</span><span>♫</span><span>♬</span></div>
                </div>
                <div className="imd-music-detail">
                  <span className="imd-kicker">MUSICAL INSTRUMENT</span>
                  <h3>{item.name}</h3>
                  <span className="imd-tradition-pill">{item.tradition}</span>
                  <p>{item.detail}</p>
                  <div className="imd-music-fact">
                    <strong>Explore its family</strong>
                    <p>{item.kind}</p>
                  </div>
                </div>
              </div>
            ))}

            <div className="imd-music-comparison">
              <div>
                <span className="imd-comparison-symbol">◉</span>
                <strong>Carnatic music</strong>
                <p>Mridangam</p>
              </div>
              <div className="imd-comparison-divider" />
              <div>
                <span className="imd-comparison-symbol">〰</span>
                <strong>Hindustani music</strong>
                <p>Sitar and Shehnai</p>
              </div>
            </div>

            <div className="imd-note-box">
              <strong>Remember</strong>
              <p>
                These are examples from the textbook, not a complete list of
                all instruments used in either musical tradition.
              </p>
            </div>
          </div>
        )}

        {stage === 4 && (
          <div className="imd-section">
            <div className="imd-heading">
              <span className="imd-kicker">DANCE ACROSS INDIA</span>
              <h2>Every region has its own dance stories</h2>
              <p>
                India has different dance forms that have originated from
                different states. Dance is one of the ways people celebrate,
                pray, share stories and bring people together.
              </p>
            </div>

            <div className="imd-dance-stage">
              <div className="imd-dance-curtain curtain-left" />
              <div className="imd-dance-curtain curtain-right" />
              <div className="imd-dance-spotlight spot-left" />
              <div className="imd-dance-spotlight spot-right" />
              <div className="imd-dance-heading">A STAGE FULL OF STORIES</div>
              <div className="imd-dance-performers">
                <Dancer variant="one" />
                <Dancer variant="two" />
                <Dancer variant="three" />
              </div>
              <div className="imd-dance-floor" />
              <div className="imd-dance-caption">
                Different states • Different dance forms • One vibrant India
              </div>
            </div>

            <div className="imd-dance-learning">
              <div className="imd-dance-learning-card">
                <span className="imd-dance-icon">01</span>
                <h3>Observe</h3>
                <p>Notice the movements, expressions, costumes and rhythm.</p>
              </div>
              <div className="imd-dance-learning-card">
                <span className="imd-dance-icon">02</span>
                <h3>Identify</h3>
                <p>Listen to or watch different dance forms with your teacher.</p>
              </div>
              <div className="imd-dance-learning-card">
                <span className="imd-dance-icon">03</span>
                <h3>Discover</h3>
                <p>Find the state where each dance form originated.</p>
              </div>
            </div>

            <div className="imd-activity-box">
              <span className="imd-kicker">TEXTBOOK • ACTIVITY 7</span>
              <h3>Dance forms and their states</h3>
              <p>
                Under your teacher's guidance, identify dance forms and mark
                the states on an India map where they originated.
              </p>
              <label htmlFor="imd-map-notes">My classroom discoveries</label>
              <textarea
                id="imd-map-notes"
                value={mapNotes}
                onChange={(e) => setMapNotes(e.target.value)}
                placeholder="Write the dance forms and their states after exploring them with your teacher..."
                rows={4}
              />
              <p className="imd-small-note">
                The textbook does not provide a fixed list of dance forms
                here. Research and complete this activity with your teacher.
              </p>
            </div>

            <div className="imd-reflection">
              <h3>Which dance would you like to learn?</h3>
              <div className="imd-reflection-options">
                {["A dance from my state", "A dance from another state", "I want to explore many forms"].map((choice) => (
                  <button
                    type="button"
                    key={choice}
                    className={danceChoice === choice ? "selected" : ""}
                    onClick={() => setDanceChoice(choice)}
                  >
                    {choice}
                  </button>
                ))}
              </div>
              <textarea
                value={danceReflection}
                onChange={(e) => setDanceReflection(e.target.value)}
                placeholder="Why would you like to learn it?"
                rows={2}
              />
            </div>
          </div>
        )}

        {stage === 5 && (
          <div className="imd-section">
            <div className="imd-heading">
              <span className="imd-kicker">GAME • BUILD A RHYTHM</span>
              <h2>Can you create your own beat?</h2>
              <p>
                Every drum has its own rhythm. Create a short rhythm pattern
                by adding beats to your music strip.
              </p>
            </div>

            <div className="imd-rhythm-studio">
              <div className="imd-rhythm-visual">
                <div className="imd-rhythm-glow" />
                <DrumIllustration shape="barrel" />
                <div className={`imd-rhythm-rings ${rhythmPlayed ? "playing" : ""}`}>
                  <span /><span /><span />
                </div>
                <div className="imd-rhythm-label">
                  {rhythmPlayed ? "YOUR RHYTHM IS READY!" : "YOUR RHYTHM STUDIO"}
                </div>
              </div>
              <div className="imd-beat-builder">
                <h3>Choose your beats</h3>
                <p>Tap the beat buttons to add them to your pattern.</p>
                <div className="imd-beat-buttons">
                  <button type="button" onClick={() => addBeat("DUM")}>
                    <span className="beat-deep" /> DUM
                  </button>
                  <button type="button" onClick={() => addBeat("TAK")}>
                    <span className="beat-sharp" /> TAK
                  </button>
                  <button type="button" onClick={() => addBeat("TIK")}>
                    <span className="beat-light" /> TIK
                  </button>
                </div>
                <div className="imd-beat-strip">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div className={`imd-beat-slot ${rhythm[i] ? "filled" : ""}`} key={i}>
                      {rhythm[i] || "—"}
                    </div>
                  ))}
                </div>
                <div className="imd-beat-actions">
                  <button type="button" onClick={clearRhythm}>Clear</button>
                  <button type="button" onClick={playRhythm} disabled={!rhythm.length}>
                    Preview pattern
                  </button>
                </div>
                {rhythmPlayed && (
                  <div className="imd-rhythm-result">
                    <strong>Your rhythm pattern</strong>
                    <p>{rhythm.join(" • ")}</p>
                    <small>Try clapping or tapping your pattern with your teacher!</small>
                  </div>
                )}
              </div>
            </div>

            <div className="imd-rhythm-challenge">
              <strong>Try this challenge</strong>
              <p>
                Make a pattern with at least four beats. Repeat it slowly,
                then try it faster. Does the rhythm feel different?
              </p>
            </div>
          </div>
        )}

        {stage === 6 && (
          <div className="imd-section">
            <div className="imd-heading">
              <span className="imd-kicker">TEXTBOOK • WRITE AND CREATE</span>
              <h2>Make your own musical instrument!</h2>
              <p>
                The textbook asks you to try making a musical instrument
                using locally available materials. Let's plan your creation.
              </p>
            </div>

            <div className="imd-craft-layout">
              <div className="imd-craft-preview">
                <span className="imd-craft-label">YOUR DIY INSTRUMENT</span>
                {craftType === "shaker" && (
                  <div className="imd-shaker">
                    <div className="imd-shaker-cap" />
                    <div className="imd-shaker-body"><i /><i /><i /></div>
                  </div>
                )}
                {craftType === "box" && (
                  <div className="imd-box-instrument">
                    <div className="imd-box-body" />
                    <span /><span /><span /><span /><span />
                  </div>
                )}
                {craftType === "drum" && (
                  <div className="imd-diy-drum">
                    <div className="imd-diy-drum-top" />
                    <div className="imd-diy-drum-body" />
                    <div className="imd-diy-drum-base" />
                  </div>
                )}
                <h3>{craftName || "My instrument"}</h3>
                <span className="imd-craft-ready">READY TO CREATE</span>
              </div>

              <div className="imd-craft-form">
                <label htmlFor="imd-craft-name">Name your instrument</label>
                <input
                  id="imd-craft-name"
                  value={craftName}
                  onChange={(e) => setCraftName(e.target.value)}
                  maxLength={35}
                />
                <strong>Choose a design idea</strong>
                <div className="imd-craft-choices">
                  <button type="button" className={craftType === "shaker" ? "selected" : ""} onClick={() => setCraftType("shaker")}>
                    Bottle shaker
                  </button>
                  <button type="button" className={craftType === "box" ? "selected" : ""} onClick={() => setCraftType("box")}>
                    Box string instrument
                  </button>
                  <button type="button" className={craftType === "drum" ? "selected" : ""} onClick={() => setCraftType("drum")}>
                    Container drum
                  </button>
                </div>
                <button className="imd-primary" onClick={() => setCraftDone(true)}>
                  Save my idea ✦
                </button>
                {craftDone && (
                  <div className="imd-craft-success">
                    <strong>Your idea is saved in this lesson!</strong>
                    <p>Now build it with safe, clean, locally available materials and adult or teacher guidance.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="imd-materials">
              <h3>Materials you could explore</h3>
              <div className="imd-material-grid">
                <div><span>01</span><strong>Clean containers</strong><p>For a shaker or simple drum body.</p></div>
                <div><span>02</span><strong>Paper and cardboard</strong><p>For shaping and decorating your instrument.</p></div>
                <div><span>03</span><strong>Reusable safe materials</strong><p>Use suitable materials available nearby.</p></div>
              </div>
              <p className="imd-safety-note">
                Ask an adult or teacher before making your instrument. Do not
                use glass, sharp edges, small choking hazards or unsafe
                materials.
              </p>
            </div>
          </div>
        )}

        {stage === 7 && (
          <div className="imd-section">
            <div className="imd-heading">
              <span className="imd-kicker">FINAL ROUND • RHYTHM CHAMPION</span>
              <h2>Let's see what you discovered!</h2>
              <p>Answer these questions and complete your music journey.</p>
            </div>

            <div className="imd-quiz">
              {quiz.map((item, i) => (
                <article className="imd-question" key={item.q}>
                  <span>QUESTION {i + 1}</span>
                  <h3>{item.q}</h3>
                  <div className="imd-quiz-options">
                    {item.options.map((option, j) => (
                      <button
                        type="button"
                        key={option}
                        disabled={quizSubmitted}
                        className={quizAnswers[i] === j ? "chosen" : ""}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [i]: j }))}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  {quizSubmitted && (
                    <div className={`imd-answer-explanation ${quizAnswers[i] === item.answer ? "right" : "wrong"}`}>
                      <strong>{quizAnswers[i] === item.answer ? "Correct!" : `Correct answer: ${item.options[item.answer]}`}</strong>
                      <p>{item.why}</p>
                    </div>
                  )}
                </article>
              ))}

              {!quizSubmitted ? (
                <button
                  className="imd-primary"
                  disabled={Object.keys(quizAnswers).length !== quiz.length}
                  onClick={() => setQuizSubmitted(true)}
                >
                  Submit answers →
                </button>
              ) : (
                <div className="imd-completion">
                  <div className="imd-completion-medal">
                    <span />
                    <strong>♪</strong>
                  </div>
                  <span className="imd-kicker">RHYTHM CHAMPION</span>
                  <h3>You scored {score} out of {quiz.length}!</h3>
                  <p>
                    {score === quiz.length
                      ? "Wonderful! You have explored India's music and dance traditions."
                      : "Well done! Read the explanations and keep exploring India's wonderful art forms."}
                  </p>
                  <button className="imd-primary" onClick={restart}>Explore again ↻</button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <footer className="imd-footer">
        <button className="imd-back" onClick={back} disabled={stage === 0}>← Previous</button>
        <span>DISCOVER • LISTEN • CELEBRATE</span>
        {stage < stages.length - 1 ? (
          <button className="imd-primary imd-next" onClick={next}>Next stage →</button>
        ) : (
          <button className="imd-primary imd-next" onClick={restart}>Restart ↻</button>
        )}
      </footer>
    </main>
  );
}
