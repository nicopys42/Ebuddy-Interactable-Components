import React, { useMemo, useState } from "react";
import "./IndianHeritage.css";

const stages = [
  "Welcome",
  "Togetherness",
  "Heritage",
  "Currency",
  "Contributors",
  "Cultural Fair",
  "Challenge",
];

const heritage = [
  {
    name: "Languages",
    detail:
      "India has a rich variety of languages. Different languages carry stories, songs and traditions.",
    visual: "script",
  },
  {
    name: "Religions",
    detail:
      "People follow different religions and beliefs. We live together with respect and understanding.",
    visual: "arches",
  },
  {
    name: "Clothing",
    detail:
      "Traditional clothing differs across regions, reflecting local styles, climate and customs.",
    visual: "fabric",
  },
  {
    name: "Traditions",
    detail:
      "Festivals, food, music, dance and customs give each region its own unique story.",
    visual: "rangoli",
  },
  {
    name: "Ayurveda",
    detail:
      "Ayurveda is part of India's rich history of health and traditional knowledge.",
    visual: "leaf",
  },
  {
    name: "Yoga & Meditation",
    detail:
      "Yoga and meditation are practices that form part of India's cultural heritage.",
    visual: "yoga",
  },
];

const currencySymbols = ["€", "$", "₱", "₹", "¥", "Ұ", "£", "₩"];

const currencyQuestions = [
  {
    q: "Which symbol represents the Indian Rupee?",
    options: ["$", "₹", "€"],
    answer: "₹",
    explain: "₹ is the symbol of the Indian Rupee.",
  },
  {
    q: "Which monument is listed for the ₹10 note in the textbook?",
    options: ["Sun Temple of Konark", "Taj Mahal", "Qutub Minar"],
    answer: "Sun Temple of Konark",
    explain:
      "The textbook table lists the Sun Temple of Konark for ₹10 and identifies Odisha as its state.",
  },
  {
    q: "What should we observe on a currency note?",
    options: [
      "Only its colour",
      "Its languages, monument, symbols and other details",
      "Only its size",
    ],
    answer: "Its languages, monument, symbols and other details",
    explain:
      "Activity 3 asks students to observe the note's value, colour, languages, monument, symbols, animals and messages.",
  },
  {
    q: "What is one purpose of raised prints and symbols on some notes?",
    options: [
      "Decoration only",
      "Helping people with visual impairment identify notes",
      "Making notes heavier",
    ],
    answer: "Helping people with visual impairment identify notes",
    explain:
      "The textbook explains that raised prints and symbols can help people with visual impairment identify currency notes.",
  },
  {
    q: "Which app is mentioned for helping identify currency notes?",
    options: ["MANI", "Maps", "Calculator"],
    answer: "MANI",
    explain:
      "The textbook mentions the MANI app, which helps identify notes through listening and feeling their vibrations.",
  },
];

const fairStates = [
  {
    state: "Maharashtra",
    dress: "Nauvari saree and traditional regional attire",
    food: "Regional dishes such as puran poli",
    festival: "Ganeshotsav",
    language: "Marathi",
    art: "Lavani and Powada",
  },
  {
    state: "Rajasthan",
    dress: "Colourful ghagra and traditional turbans",
    food: "Dal baati churma",
    festival: "Gangaur",
    language: "Rajasthani languages",
    art: "Ghoomar",
  },
  {
    state: "Kerala",
    dress: "Kasavu saree and mundu",
    food: "Appam and regional dishes",
    festival: "Onam",
    language: "Malayalam",
    art: "Kathakali",
  },
  {
    state: "Punjab",
    dress: "Traditional Punjabi suits and turbans",
    food: "Makki di roti and sarson da saag",
    festival: "Baisakhi",
    language: "Punjabi",
    art: "Bhangra and Giddha",
  },
  {
    state: "West Bengal",
    dress: "Traditional Bengali saree and dhoti",
    food: "Rice and fish preparations",
    festival: "Durga Puja",
    language: "Bengali",
    art: "Baul music",
  },
  {
    state: "Tamil Nadu",
    dress: "Traditional saree and veshti",
    food: "Idli and dosa",
    festival: "Pongal",
    language: "Tamil",
    art: "Bharatanatyam",
  },
];

const contributorPrompts = [
  "A freedom fighter who worked for India's independence",
  "A leader who served the country",
  "A scientist who contributed to knowledge and discovery",
  "A person from your locality who helped the community",
];

function Progress({ stage }) {
  return (
    <div className="ih-progress">
      <span style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
    </div>
  );
}

function MonumentScene() {
  return (
    <div className="ih-monument-scene">
      <div className="ih-sky-sun" />
      <div className="ih-cloud cloud-a" />
      <div className="ih-cloud cloud-b" />
      <div className="ih-temple">
        <div className="ih-temple-flag" />
        <div className="ih-temple-top" />
        <div className="ih-temple-roof roof-a" />
        <div className="ih-temple-roof roof-b" />
        <div className="ih-temple-body">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="ih-temple-door" />
        <div className="ih-temple-base" />
      </div>
      <div className="ih-konark-wheel">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="ih-scene-ground" />
      <div className="ih-scene-caption">INDIA • HISTORY • HERITAGE</div>
    </div>
  );
}

function UnityThreads() {
  return (
    <div className="ih-thread-art">
      <div className="ih-thread-label">MANY THREADS</div>
      <div className="ih-thread-weave">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} style={{ "--thread": i }} />
        ))}
      </div>
      <div className="ih-thread-label bottom">ONE VIBRANT FABRIC</div>
    </div>
  );
}

function CurrencyNote({ denomination = "₹10", selected = false }) {
  return (
    <div className={`ih-note ${selected ? "selected" : ""}`}>
      <div className="ih-note-border">
        <div className="ih-note-top">
          <span>RESERVE BANK OF INDIA</span>
          <b>{denomination}</b>
        </div>
        <div className="ih-note-center">
          <div className="ih-gandhi-portrait">
            <div className="ih-portrait-head" />
            <div className="ih-portrait-body" />
          </div>
          <div className="ih-note-monument">
            <div className="ih-mini-temple">
              <i />
              <i />
              <i />
            </div>
            <small>INDIAN HERITAGE</small>
          </div>
        </div>
        <div className="ih-note-bottom">
          <span>भारत • INDIA</span>
          <span>₹</span>
          <span>✦ ✦ ✦</span>
        </div>
      </div>
      <div className="ih-note-watermark" />
    </div>
  );
}

function HeritageVisual({ type }) {
  if (type === "script")
    return (
      <div className="ih-script-art">
        <span>अ</span>
        <span>க</span>
        <span>অ</span>
        <span>ಕ</span>
        <span>అ</span>
        <span>ਪ</span>
      </div>
    );
  if (type === "arches")
    return (
      <div className="ih-arches-art">
        <i />
        <i />
        <i />
        <i />
      </div>
    );
  if (type === "fabric")
    return (
      <div className="ih-fabric-art">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    );
  if (type === "rangoli")
    return (
      <div className="ih-rangoli-art">
        <i />
        <i />
        <i />
        <i />
        <b />
      </div>
    );
  if (type === "leaf")
    return (
      <div className="ih-leaf-art">
        <i />
        <i />
        <i />
        <i />
        <span />
      </div>
    );
  return (
    <div className="ih-yoga-art">
      <div className="ih-yoga-head" />
      <div className="ih-yoga-body" />
      <i />
      <b />
    </div>
  );
}

export default function IndianHeritage() {
  const [stage, setStage] = useState(0);
  const [heritageChoice, setHeritageChoice] = useState(0);
  const [noteValue, setNoteValue] = useState("₹10");
  const [noteObservations, setNoteObservations] = useState({
    colour: "",
    languages: "",
    monument: "",
    symbols: "",
    animals: "",
    message: "",
  });
  const [symbolChoice, setSymbolChoice] = useState("");
  const [currencySubmitted, setCurrencySubmitted] = useState(false);
  const [animalChoice, setAnimalChoice] = useState("");
  const [languageChoice, setLanguageChoice] = useState("");
  const [languageReason, setLanguageReason] = useState("");
  const [contributors, setContributors] = useState(["", "", ""]);
  const [localHero, setLocalHero] = useState("");
  const [localContribution, setLocalContribution] = useState("");
  const [fairState, setFairState] = useState("Maharashtra");
  const [fairNotes, setFairNotes] = useState({});
  const [fairVisited, setFairVisited] = useState([]);
  const [fairReflection, setFairReflection] = useState("");
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState(0);

  const score = useMemo(
    () =>
      currencyQuestions.filter((q, i) => quizAnswers[i] === q.answer).length,
    [quizAnswers],
  );

  const currentFair = fairStates.find((item) => item.state === fairState);
  const next = () => setStage((s) => Math.min(s + 1, stages.length - 1));
  const back = () => setStage((s) => Math.max(s - 1, 0));

  const restart = () => {
    setStage(0);
    setHeritageChoice(0);
    setCurrencySubmitted(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setActiveQuiz(0);
    setFairVisited([]);
  };

  return (
    <main className="ih-lesson">
      <header className="ih-header">
        <div className="ih-brand">
          <div className="ih-brand-icon">
            <span />
            <span />
            <span />
          </div>
          <div>
            <small>CLASS 5 • OUR VIBRANT COUNTRY</small>
            <h1>India's Heritage & Shared Identity</h1>
          </div>
        </div>
        <span className="ih-stage-count">
          {stage + 1} / {stages.length}
        </span>
      </header>

      <Progress stage={stage} />
      <nav className="ih-nav">
        {stages.map((name, i) => (
          <button
            key={name}
            className={stage === i ? "active" : stage > i ? "done" : ""}
            onClick={() => setStage(i)}
          >
            <span>{stage > i ? "✓" : i + 1}</span>
            <small>{name}</small>
          </button>
        ))}
      </nav>

      <section className="ih-content" key={stage}>
        {stage === 0 && (
          <div className="ih-welcome">
            <div className="ih-welcome-scene">
              <div className="ih-welcome-sun" />
              <div className="ih-welcome-title">
                <small>WELCOME TO THE DISCOVERY MUSEUM</small>
                <h2>
                  One Country.
                  <br />
                  <em>Many Stories.</em>
                </h2>
              </div>
              <UnityThreads />
              <div className="ih-landmark-row">
                <div className="ih-welcome-temple">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="ih-welcome-bridge">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="ih-welcome-rocket">
                  <i />
                </div>
              </div>
              <div className="ih-welcome-ground" />
            </div>
            <div className="ih-welcome-copy">
              <span className="ih-kicker">A JOURNEY THROUGH INDIA</span>
              <h2>Different cultures, one shared identity.</h2>
              <p>
                India is a land of many languages, religions, clothing styles
                and traditions. Every region has a unique story, yet we live
                together, helping and supporting one another.
              </p>
              <div className="ih-welcome-points">
                <span>Explore our heritage</span>
                <span>Discover what connects us</span>
                <span>Celebrate India's diversity</span>
              </div>
              <button className="ih-primary" onClick={next}>
                Start exploring <b>→</b>
              </button>
            </div>
          </div>
        )}

        {stage === 1 && (
          <div className="ih-section">
            <div className="ih-heading">
              <span className="ih-kicker">
                GALLERY 01 • SPIRIT OF TOGETHERNESS
              </span>
              <h2>Many different threads make one beautiful fabric</h2>
              <p>
                India has a rich variety of languages, religions, clothing and
                traditions. We live together, helping and supporting each other.
              </p>
            </div>
            <div className="ih-unity-hero">
              <UnityThreads />
              <div>
                <h3>Every region tells a unique story</h3>
                <p>
                  Imagine every region as a colourful thread. Each thread is
                  different, but when woven together, they create one strong,
                  vibrant fabric full of energy, colour and life.
                </p>
              </div>
            </div>
            <div className="ih-heritage-grid">
              {heritage.map((item, i) => (
                <button
                  key={item.name}
                  className={`ih-heritage-card ${heritageChoice === i ? "selected" : ""}`}
                  onClick={() => setHeritageChoice(i)}
                >
                  <div className={`ih-heritage-art art-${item.visual}`}>
                    <HeritageVisual type={item.visual} />
                  </div>
                  <strong>{item.name}</strong>
                  <span>Discover →</span>
                </button>
              ))}
            </div>
            <div className="ih-heritage-detail">
              <div
                className={`ih-detail-art art-${heritage[heritageChoice].visual}`}
              >
                <HeritageVisual type={heritage[heritageChoice].visual} />
              </div>
              <div>
                <span className="ih-kicker">HERITAGE SPOTLIGHT</span>
                <h3>{heritage[heritageChoice].name}</h3>
                <p>{heritage[heritageChoice].detail}</p>
              </div>
            </div>
            <div className="ih-future-card">
              <div className="ih-future-scene">
                <div className="ih-future-sky" />
                <div className="ih-future-building" />
                <div className="ih-future-bridge" />
                <div className="ih-future-train">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="ih-future-rocket">
                  <i />
                </div>
                <div className="ih-future-phone">
                  <span>₹</span>
                  <small>PAY</small>
                </div>
              </div>
              <div>
                <span className="ih-kicker">TRADITION MEETS TOMORROW</span>
                <h3>India's exciting future</h3>
                <p>
                  The textbook describes scientists launching rockets, farmers
                  using technology to grow better crops, children learning
                  science and technology, faster trains, digital payments and
                  connections across the world.
                </p>
                <strong>
                  Modern changes add new colours to our traditions; they do not
                  simply replace them.
                </strong>
              </div>
            </div>
          </div>
        )}

        {stage === 2 && (
          <div className="ih-section">
            <div className="ih-heading">
              <span className="ih-kicker">
                GALLERY 02 • MONUMENTS & HERITAGE
              </span>
              <h2>Stories carved in stone</h2>
              <p>
                Monuments remind us of history, art, architecture and the people
                who came before us.
              </p>
            </div>
            <MonumentScene />
            <div className="ih-monument-info">
              <div>
                <span className="ih-kicker">TEXTBOOK EXAMPLE</span>
                <h3>Sun Temple of Konark</h3>
                <p>
                  The textbook's currency-note table identifies the Sun Temple
                  of Konark for the ₹10 denomination and gives Odisha as its
                  state.
                </p>
                <span className="ih-state-pill">ODISHA • INDIA</span>
              </div>
              <div className="ih-wheel-detail">
                <div className="ih-large-wheel">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <small>Inspired by the temple's famous stone wheel</small>
              </div>
            </div>
            <div className="ih-explore-note">
              <strong>Look closely!</strong>
              <p>
                Notice the temple's layered structure, carved details and wheel
                design. India's heritage includes many monuments from different
                regions.
              </p>
            </div>
          </div>
        )}

        {stage === 3 && (
          <div className="ih-section">
            <div className="ih-heading">
              <span className="ih-kicker">
                GALLERY 03 • FINDING INDIA IN CURRENCY NOTES
              </span>
              <h2>Become a currency-note detective!</h2>
              <p>
                Observe a real Indian currency note carefully. The textbook asks
                you to identify its value, colour, languages, monument, symbols,
                animals and messages.
              </p>
            </div>
            <div className="ih-currency-layout">
              <div className="ih-currency-display">
                <div className="ih-note-spotlight">
                  <CurrencyNote denomination={noteValue} selected />
                </div>
                <div className="ih-note-select">
                  {["₹10", "₹20", "₹50", "₹100", "₹200", "₹500"].map((v) => (
                    <button
                      key={v}
                      className={noteValue === v ? "selected" : ""}
                      onClick={() => setNoteValue(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <p className="ih-disclaimer">
                  Illustrative learning artwork, not a reproduction of a real
                  banknote. Use an actual note for observation.
                </p>
              </div>
              <div className="ih-currency-form">
                <h3>My observation notebook</h3>
                {[
                  ["colour", "What colour do you notice?"],
                  ["languages", "Which languages can you find?"],
                  ["monument", "Which monument is shown?"],
                  ["symbols", "What symbols do you notice?"],
                  ["animals", "Which animals can you see?"],
                  ["message", "Is there any message or other detail?"],
                ].map(([key, label]) => (
                  <label key={key}>
                    {label}
                    <input
                      value={noteObservations[key]}
                      onChange={(e) =>
                        setNoteObservations((p) => ({
                          ...p,
                          [key]: e.target.value,
                        }))
                      }
                      placeholder="Write your observation..."
                    />
                  </label>
                ))}
                <button
                  className="ih-primary"
                  onClick={() => setCurrencySubmitted(true)}
                >
                  Save observations
                </button>
                {currencySubmitted && (
                  <div className="ih-saved">
                    <strong>Observation saved!</strong>
                    <p>
                      Compare your findings with a classmate's note and discuss
                      what is similar or different.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="ih-currency-challenges">
              <article className="ih-mini-game">
                <span className="ih-kicker">CHALLENGE 01</span>
                <h3>Find the Indian currency symbol</h3>
                <p>Tap the symbol used for the Indian Rupee.</p>
                <div className="ih-symbol-grid">
                  {currencySymbols.map((symbol) => (
                    <button
                      key={symbol}
                      className={symbolChoice === symbol ? "selected" : ""}
                      onClick={() => setSymbolChoice(symbol)}
                    >
                      {symbol}
                    </button>
                  ))}
                </div>
                {symbolChoice && (
                  <p
                    className={
                      symbolChoice === "₹" ? "ih-correct" : "ih-try-again"
                    }
                  >
                    {symbolChoice === "₹"
                      ? "Correct! ₹ is the Indian Rupee symbol."
                      : "Not quite. Look for the symbol shown on Indian currency notes."}
                  </p>
                )}
                <small>
                  Can you identify another country's currency symbol too?
                </small>
              </article>
              <article className="ih-mini-game">
                <span className="ih-kicker">CHALLENGE 02</span>
                <h3>₹10 note animal detective</h3>
                <p>
                  Look at an actual ₹10 note. Which animals can you identify?
                </p>
                <div className="ih-animal-options">
                  {[
                    "Elephant",
                    "Tiger",
                    "Rhinoceros",
                    "Lion",
                    "Deer",
                    "Bird",
                  ].map((animal) => (
                    <button
                      key={animal}
                      className={animalChoice === animal ? "selected" : ""}
                      onClick={() => setAnimalChoice(animal)}
                    >
                      {animal}
                    </button>
                  ))}
                </div>
                {animalChoice && (
                  <p className="ih-animal-feedback">
                    Good observation! Check your answer against an actual ₹10
                    note. The prototype does not mark a guess as correct.
                  </p>
                )}
              </article>
            </div>

            <div className="ih-do-you-know">
              <div className="ih-do-you-know-art">
                <div className="ih-gandhi-spectacles">
                  <i />
                  <i />
                  <span />
                </div>
              </div>
              <div>
                <span className="ih-kicker">DID YOU KNOW?</span>
                <h3>More than what meets the eye!</h3>
                <p>
                  The textbook explains that Mahatma Gandhi's portrait appears
                  on currency notes, with another smaller image visible when a
                  note is held to the light. The spectacles symbol is associated
                  with Swachh Bharat Abhiyan, inspired by Gandhi ji's emphasis
                  on cleanliness.
                </p>
                <p>
                  Some notes also have raised prints and symbols to help people
                  with visual impairment identify them. The MANI app helps
                  identify notes by listening to and feeling their vibrations.
                </p>
              </div>
            </div>
          </div>
        )}

        {stage === 4 && (
          <div className="ih-section">
            <div className="ih-heading">
              <span className="ih-kicker">
                GALLERY 04 • PEOPLE WHO SHAPED INDIA
              </span>
              <h2>Great people, lasting contributions</h2>
              <p>
                India's story is shaped by people who have contributed to the
                nation in many different ways.
              </p>
            </div>
            <div className="ih-contributor-banner">
              <div className="ih-contributor-silhouettes">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <div>
                <h3>Every contribution matters</h3>
                <p>
                  The textbook shows portraits of great men and women and asks
                  students to identify them and write a few lines about their
                  contributions.
                </p>
              </div>
            </div>
            <div className="ih-research-activity">
              <span className="ih-kicker">TEXTBOOK ACTIVITY</span>
              <h3>Research and remember</h3>
              <p>
                Use your textbook's portraits, school resources and teacher
                guidance to identify the people shown. Write about their
                contributions in your own words.
              </p>
              {contributors.map((value, i) => (
                <label key={i}>
                  <span>PERSON {i + 1}</span>
                  <input
                    value={value}
                    onChange={(e) =>
                      setContributors((p) =>
                        p.map((v, j) => (j === i ? e.target.value : v)),
                      )
                    }
                    placeholder="Name and contribution..."
                  />
                </label>
              ))}
            </div>
            <div className="ih-local-hero">
              <div className="ih-local-hero-art">
                <div className="ih-local-medal">✦</div>
                <div className="ih-local-person" />
              </div>
              <div>
                <span className="ih-kicker">
                  GROUP ACTIVITY • YOUR COMMUNITY
                </span>
                <h3>Discover a local hero</h3>
                <p>
                  Ask elders about people from your locality or state who have
                  contributed to the nation. Share what you learn with your
                  classmates.
                </p>
                <label>
                  Name of the person
                  <input
                    value={localHero}
                    onChange={(e) => setLocalHero(e.target.value)}
                    placeholder="Who did you learn about?"
                  />
                </label>
                <label>
                  What did they contribute?
                  <textarea
                    value={localContribution}
                    onChange={(e) => setLocalContribution(e.target.value)}
                    placeholder="Write a few lines about their contribution..."
                    rows={3}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {stage === 5 && (
          <div className="ih-section">
            <div className="ih-heading">
              <span className="ih-kicker">PROJECT • CULTURAL FAIR</span>
              <h2>Welcome to the India Cultural Fair!</h2>
              <p>
                Every state tells its own colourful story. Explore a state booth
                and discover its traditional dress, popular food, festivals,
                languages, dance and music.
              </p>
            </div>
            <div className="ih-fair-banner">
              <div className="ih-fair-flags">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <h3>One fair. Many state stories.</h3>
              <p>Explore the booths and collect cultural discoveries.</p>
            </div>
            <div className="ih-fair-layout">
              <div className="ih-booth-list">
                <strong>Choose a state booth</strong>
                {fairStates.map((item) => (
                  <button
                    key={item.state}
                    className={fairState === item.state ? "selected" : ""}
                    onClick={() => {
                      setFairState(item.state);
                      setFairVisited((p) =>
                        p.includes(item.state) ? p : [...p, item.state],
                      );
                    }}
                  >
                    {item.state}
                    <span>Visit →</span>
                  </button>
                ))}
              </div>
              <div className="ih-state-booth">
                <div className="ih-booth-canopy">
                  <span>{currentFair.state.toUpperCase()}</span>
                </div>
                <div className="ih-booth-content">
                  <div className="ih-booth-art">
                    <div className="ih-booth-motif">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                  <h3>{currentFair.state}</h3>
                  <div className="ih-fair-facts">
                    <div>
                      <span>TRADITIONAL DRESS</span>
                      <strong>{currentFair.dress}</strong>
                    </div>
                    <div>
                      <span>POPULAR FOOD</span>
                      <strong>{currentFair.food}</strong>
                    </div>
                    <div>
                      <span>FESTIVAL</span>
                      <strong>{currentFair.festival}</strong>
                    </div>
                    <div>
                      <span>LANGUAGE</span>
                      <strong>{currentFair.language}</strong>
                    </div>
                    <div>
                      <span>DANCE / MUSIC</span>
                      <strong>{currentFair.art}</strong>
                    </div>
                  </div>
                  <label>
                    What else did you discover?
                    <textarea
                      rows={2}
                      value={fairNotes[fairState] || ""}
                      onChange={(e) =>
                        setFairNotes((p) => ({
                          ...p,
                          [fairState]: e.target.value,
                        }))
                      }
                      placeholder="Add a fact from your research..."
                    />
                  </label>
                </div>
              </div>
            </div>
            <div className="ih-fair-progress">
              <strong>
                Booths visited: {fairVisited.length} / {fairStates.length}
              </strong>
              <div>
                <span
                  style={{
                    width: `${(fairVisited.length / fairStates.length) * 100}%`,
                  }}
                />
              </div>
              <p>
                In the real classroom project, divide into groups, assign each
                group a different state, prepare posters or cut-outs, set up
                booths, and visit one another's booths.
              </p>
            </div>
            <div className="ih-fair-reflection">
              <h3>After visiting the fair, reflect together</h3>
              <p>
                What unique features did you find in each state? What
                similarities or common values did you discover?
              </p>
              <textarea
                value={fairReflection}
                onChange={(e) => setFairReflection(e.target.value)}
                rows={3}
                placeholder="Write your reflections..."
              />
            </div>
          </div>
        )}

        {stage === 6 && (
          <div className="ih-section">
            <div className="ih-heading">
              <span className="ih-kicker">
                FINAL CHALLENGE • HERITAGE EXPLORER
              </span>
              <h2>What have you discovered about India?</h2>
              <p>
                Answer each question and earn your Heritage Explorer
                certificate.
              </p>
            </div>
            <div className="ih-quiz">
              {currencyQuestions.map((q, i) => (
                <article className="ih-question" key={q.q}>
                  <span>QUESTION {i + 1}</span>
                  <h3>{q.q}</h3>
                  <div className="ih-quiz-options">
                    {q.options.map((option) => (
                      <button
                        key={option}
                        disabled={quizSubmitted}
                        className={quizAnswers[i] === option ? "selected" : ""}
                        onClick={() =>
                          setQuizAnswers((p) => ({ ...p, [i]: option }))
                        }
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  {quizSubmitted && (
                    <div
                      className={`ih-answer ${quizAnswers[i] === q.answer ? "right" : "wrong"}`}
                    >
                      <strong>
                        {quizAnswers[i] === q.answer
                          ? "Correct!"
                          : `Answer: ${q.answer}`}
                      </strong>
                      <p>{q.explain}</p>
                    </div>
                  )}
                </article>
              ))}
              {!quizSubmitted ? (
                <button
                  className="ih-primary"
                  disabled={
                    Object.keys(quizAnswers).length !== currencyQuestions.length
                  }
                  onClick={() => setQuizSubmitted(true)}
                >
                  Submit answers →
                </button>
              ) : (
                <div className="ih-completion">
                  <div className="ih-completion-medal">
                    <span>✦</span>
                  </div>
                  <span className="ih-kicker">HERITAGE EXPLORER</span>
                  <h3>
                    You scored {score} / {currencyQuestions.length}
                  </h3>
                  <p>
                    {score === currencyQuestions.length
                      ? "Fantastic! You are a true Heritage Explorer."
                      : "Great effort! Review the explanations and explore the galleries again."}
                  </p>
                  <button className="ih-primary" onClick={restart}>
                    Explore again ↻
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <footer className="ih-footer">
        <button className="ih-back" onClick={back} disabled={stage === 0}>
          ← Previous
        </button>
        <span>EXPLORE • RESPECT • CELEBRATE</span>
        {stage < stages.length - 1 ? (
          <button className="ih-primary ih-next" onClick={next}>
            Next gallery →
          </button>
        ) : (
          <button className="ih-primary ih-next" onClick={restart}>
            Restart ↻
          </button>
        )}
      </footer>
    </main>
  );
}
