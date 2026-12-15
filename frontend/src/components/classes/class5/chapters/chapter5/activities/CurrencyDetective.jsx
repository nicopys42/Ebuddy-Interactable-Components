
import React, { useMemo, useState } from "react";
import "./CurrencyDetective.css";

const observations = [
  { key: "value", label: "Value of the note", icon: "₹", placeholder: "e.g. ₹10, ₹20, ₹50..." },
  { key: "colour", label: "Colour of the note", icon: "🎨", placeholder: "Describe its main colours..." },
  { key: "languages", label: "Number of languages", icon: "🔤", placeholder: "Count the languages..." },
  { key: "languageOrder", label: "Languages and their order", icon: "🗣️", placeholder: "Write the languages you can identify..." },
  { key: "monument", label: "Name of the monument", icon: "🏛️", placeholder: "What monument can you see?" },
  { key: "symbols", label: "Symbols seen on the note", icon: "🔎", placeholder: "List the symbols..." },
  { key: "animals", label: "Images of animals", icon: "🦁", placeholder: "Which animals can you find?" },
  { key: "message", label: "Any message written on the note", icon: "✍️", placeholder: "Write a message you notice..." },
  { key: "other", label: "Anything else", icon: "✨", placeholder: "Record another interesting detail..." },
];

const discoveries = {
  accessibility: {
    icon: "👆",
    label: "INCLUSION MATTERS",
    title: "Money that can be felt",
    text: "Some currency notes have raised prints and symbols that help people with visual impairment identify them by touch.",
    extra: "The MANI app helps people identify different currency notes. It can assist through audio and vibration-based features.",
  },
  lions: {
    icon: "🦁",
    label: "WILDLIFE DISCOVERY",
    title: "The lions of Gir",
    text: "A long time ago, lions roamed freely over vast areas of India. Today, Asiatic lions are found in the wild in the Gir forests of Gujarat.",
    extra: "Their numbers had fallen to only a few dozen about 150 years ago. Conservation efforts helped their population recover to several hundred in the wild, as described in the textbook.",
  },
};

const emblemSymbols = [
  { id: "sun", icon: "☀", name: "Sun", meaning: "Energy and hope" },
  { id: "tree", icon: "🌳", name: "Tree", meaning: "Nature and growth" },
  { id: "book", icon: "📖", name: "Book", meaning: "Learning and knowledge" },
  { id: "bird", icon: "🕊", name: "Bird", meaning: "Peace and freedom" },
  { id: "star", icon: "★", name: "Star", meaning: "Excellence and dreams" },
  { id: "flower", icon: "🌼", name: "Flower", meaning: "Kindness and beauty" },
  { id: "chakra", icon: "☸", name: "Chakra", meaning: "Movement and progress" },
  { id: "mountain", icon: "⛰", name: "Mountain", meaning: "Strength and courage" },
];

const emblemColours = [
  { id: "teal", name: "Teal", value: "#287d83" },
  { id: "saffron", name: "Saffron", value: "#d88c45" },
  { id: "indigo", name: "Indigo", value: "#344a78" },
  { id: "forest", name: "Forest", value: "#49775b" },
  { id: "plum", name: "Plum", value: "#865b80" },
];

function CurrencyDetective() {
  const [stage, setStage] = useState(0);
  const [noteValue, setNoteValue] = useState("20");
  const [observed, setObserved] = useState({});
  const [worksheetSaved, setWorksheetSaved] = useState(false);
  const [lightOn, setLightOn] = useState(false);
  const [spectaclesFound, setSpectaclesFound] = useState(false);
  const [symbolAnswer, setSymbolAnswer] = useState("");
  const [symbolChecked, setSymbolChecked] = useState(false);
  const [popup, setPopup] = useState("");
  const [emblemName, setEmblemName] = useState("");
  const [emblemMotto, setEmblemMotto] = useState("");
  const [emblemSymbol, setEmblemSymbol] = useState("tree");
  const [emblemColour, setEmblemColour] = useState("teal");
  const [emblemFinished, setEmblemFinished] = useState(false);

  const selectedSymbol = emblemSymbols.find((item) => item.id === emblemSymbol);
  const selectedColour = emblemColours.find((item) => item.id === emblemColour);

  const filledObservations = useMemo(
    () => observations.filter((item) => observed[item.key]?.trim()),
    [observed]
  );

  const stages = [
    "Enter the lab",
    "Inspect a note",
    "Hidden details",
    "Symbols of India",
    "Design an emblem",
    "Detective report",
  ];

  const updateObservation = (key, value) => {
    setObserved((previous) => ({ ...previous, [key]: value }));
    setWorksheetSaved(false);
  };

  const goToStage = (next) => setStage(Math.max(0, Math.min(next, 5)));

  const restart = () => {
    setStage(0);
    setNoteValue("20");
    setObserved({});
    setWorksheetSaved(false);
    setLightOn(false);
    setSpectaclesFound(false);
    setSymbolAnswer("");
    setSymbolChecked(false);
    setPopup("");
    setEmblemName("");
    setEmblemMotto("");
    setEmblemSymbol("tree");
    setEmblemColour("teal");
    setEmblemFinished(false);
  };

  return (
    <div className="cd">
      <header className="cd-header">
        <div>
          <span className="cd-eyebrow">CHAPTER 5 · FIELD INVESTIGATION 03</span>
          <h2>Finding India in Currency Notes</h2>
          <p>Look closely. Discover the stories hidden in money.</p>
        </div>
        <div className="cd-header-icon">🔍</div>
      </header>

      <div className="cd-fact-shortcuts">
        <button type="button" onClick={() => setPopup("accessibility")}>
          <span>👆</span> Money for everyone
        </button>
        <button type="button" onClick={() => setPopup("lions")}>
          <span>🦁</span> Discover the lions
        </button>
      </div>

      <nav className="cd-progress" aria-label="Learning stages">
        {stages.map((item, index) => (
          <button
            type="button"
            key={item}
            className={`${stage === index ? "active" : ""} ${stage > index ? "done" : ""}`}
            onClick={() => goToStage(index)}
          >
            <span>{stage > index ? "✓" : `0${index + 1}`}</span>
            <small>{item}</small>
          </button>
        ))}
      </nav>

      <main className="cd-main" key={stage}>
        {stage === 0 && (
          <section className="cd-panel">
            <div className="cd-scene-label">WELCOME, CURRENCY DETECTIVE!</div>

            <div className="cd-lab-hero">
              <div className="cd-lab-orbit cd-orbit-one" />
              <div className="cd-lab-orbit cd-orbit-two" />
              <div className="cd-magnifier">
                <span>₹</span>
              </div>
              <div className="cd-floating-coin coin-one">₹</div>
              <div className="cd-floating-coin coin-two">✦</div>
              <div className="cd-floating-coin coin-three">🔎</div>
              <div className="cd-lab-floor" />
              <div className="cd-lab-label">THE CURRENCY DISCOVERY LAB</div>
            </div>

            <span className="cd-chip">YOUR MISSION</span>
            <h3>Can you find India on a currency note?</h3>
            <p>
              Your teacher wants you to look carefully at an Indian currency
              note. It may look ordinary at first, but it contains many
              interesting details about our country.
            </p>

            <div className="cd-mission-cards">
              <div><span>🔎</span><strong>Observe</strong><small>Look closely at a note.</small></div>
              <div><span>💡</span><strong>Discover</strong><small>Find hidden details.</small></div>
              <div><span>🎨</span><strong>Create</strong><small>Design your own emblem.</small></div>
            </div>

            <div className="cd-instruction">
              <span>🪙</span>
              <div>
                <strong>What you need</strong>
                <p>
                  An Indian currency note. Ask an adult to help you handle it
                  carefully. Never tear, write on or damage a real note.
                </p>
              </div>
            </div>

            <button className="cd-primary" type="button" onClick={() => goToStage(1)}>
              Enter the discovery lab <span>→</span>
            </button>
          </section>
        )}

        {stage === 1 && (
          <section className="cd-panel">
            <div className="cd-scene-label">ACTIVITY 3 · LOOK CLOSER</div>
            <span className="cd-chip">THE INSPECTION DESK</span>
            <h3>Choose a note to investigate</h3>
            <p>
              Take any Indian currency note and observe it carefully.
              Select its value below, then fill in your observations.
            </p>

            <div className="cd-note-selector">
              {["10", "20", "50", "100", "200", "500"].map((value) => (
                <button
                  type="button"
                  key={value}
                  className={noteValue === value ? "selected" : ""}
                  onClick={() => {
                    setNoteValue(value);
                    updateObservation("value", `₹${value}`);
                  }}
                >
                  <span>₹</span>{value}
                </button>
              ))}
            </div>

            <div className="cd-note-stage">
              <div className={`cd-demo-note cd-note-${noteValue}`}>
                <div className="cd-note-border">
                  <div className="cd-note-top">
                    <span>RESERVE BANK OF INDIA</span>
                    <span>भारत</span>
                  </div>
                  <div className="cd-note-content">
                    <div className="cd-note-seal">₹</div>
                    <div className="cd-note-value">
                      <small>GOVERNMENT OF INDIA</small>
                      <strong>{noteValue}</strong>
                      <span>RUPEES</span>
                    </div>
                    <div className="cd-note-gandhi">G</div>
                  </div>
                  <div className="cd-note-bottom">
                    <span>✦ ✦ ✦</span>
                    <span>INDIA</span>
                  </div>
                </div>
              </div>
              <span className="cd-demo-disclaimer">
                Illustrative learning graphic — not a reproduction of a real banknote.
              </span>
            </div>

            <div className="cd-observation-heading">
              <div>
                <span>YOUR OBSERVATION SHEET</span>
                <h4>What can you find?</h4>
              </div>
              <span className="cd-count">{filledObservations.length}/9</span>
            </div>

            <div className="cd-observation-list">
              {observations.map((item, index) => (
                <label className="cd-observation-row" key={item.key}>
                  <span className="cd-observation-icon">{item.icon}</span>
                  <span className="cd-observation-field">
                    <strong>{index + 1}. {item.label}</strong>
                    <input
                      value={item.key === "value" ? `₹${noteValue}` : (observed[item.key] || "")}
                      onChange={(event) => updateObservation(item.key, event.target.value)}
                      placeholder={item.placeholder}
                      disabled={item.key === "value"}
                    />
                  </span>
                  {observed[item.key]?.trim() && <span className="cd-row-check">✓</span>}
                </label>
              ))}
            </div>

            <div className="cd-observation-tip">
              <span>💡</span>
              <p>
                Some details may be difficult to identify. Use a real note
                and ask your teacher or an elder for help.
              </p>
            </div>

            <button
              type="button"
              className="cd-primary"
              disabled={filledObservations.length < 3}
              onClick={() => {
                setWorksheetSaved(true);
                goToStage(2);
              }}
            >
              Save observations and continue <span>→</span>
            </button>
            <small className="cd-hint">Record at least three observations to continue. You can complete the rest later.</small>
          </section>
        )}

        {stage === 2 && (
          <section className="cd-panel">
            <div className="cd-scene-label">HIDDEN DETAILS · LIGHT INVESTIGATION</div>
            <span className="cd-chip">CAN YOU SPOT WHAT OTHERS MISS?</span>
            <h3>Two images of Mahatma Gandhi?</h3>
            <p>
              The teacher asks the children to look at the picture on a
              currency note. They recognise Mahatma Gandhi. But there is
              something else to discover!
            </p>

            <div className={`cd-light-lab ${lightOn ? "lit" : ""}`}>
              <div className="cd-light-beam" />
              <div className="cd-note-window">
                <div className="cd-mini-note">
                  <div className="cd-mini-note-top">RESERVE BANK OF INDIA</div>
                  <div className="cd-mini-note-main">
                    <div className="cd-gandhi-portrait">G</div>
                    <div className="cd-mini-note-lines">
                      <span /><span /><span /><span />
                    </div>
                  </div>
                  <div className="cd-mini-note-bottom">INDIA · ₹</div>
                  <div className={`cd-hidden-portrait ${lightOn ? "revealed" : ""}`}>
                    G
                  </div>
                </div>
                {!lightOn && <div className="cd-scan-overlay">HIDDEN DETAIL</div>}
              </div>
              <div className="cd-light-rays">✦　✧　✦　✧</div>
            </div>

            <div className="cd-light-control">
              <div>
                <strong>{lightOn ? "Hidden image revealed!" : "Hold the note up to the light"}</strong>
                <p>
                  {lightOn
                    ? "A smaller image of Gandhi ji becomes visible."
                    : "Imagine holding your real currency note against a light source."}
                </p>
              </div>
              <button
                type="button"
                className={lightOn ? "active" : ""}
                onClick={() => setLightOn(!lightOn)}
              >
                {lightOn ? "Turn light off" : "✨ Reveal"}
              </button>
            </div>

            <div className="cd-spectacle-game">
              <div className="cd-spectacle-art">
                <div className="cd-face">
                  <div className="cd-face-hair" />
                  <div className="cd-face-glasses">
                    <span /><span />
                    <i />
                  </div>
                  <div className="cd-face-smile" />
                </div>
                <button
                  type="button"
                  className={`cd-find-target ${spectaclesFound ? "found" : ""}`}
                  onClick={() => setSpectaclesFound(true)}
                  aria-label="Find Gandhi's spectacles"
                >
                  {spectaclesFound ? "✓" : "⌕"}
                </button>
                {spectaclesFound && <span className="cd-found-spark">✦</span>}
              </div>
              <div className="cd-spectacle-copy">
                <span>MINI MISSION</span>
                <strong>Find the tiny spectacles!</strong>
                <p>
                  The spectacles on the note are based on Gandhi ji's
                  spectacles. They are a symbol of Swachh Bharat Abhiyan
                  (Clean India Mission).
                </p>
                {spectaclesFound ? (
                  <div className="cd-success">You found the symbol! Great observation. 🎉</div>
                ) : (
                  <small>Tap the magnifying glass on the illustration.</small>
                )}
              </div>
            </div>

            <div className="cd-clean-message">
              <span>🧹</span>
              <div>
                <strong>Why spectacles?</strong>
                <p>
                  Gandhi ji was particular about keeping surroundings clean.
                  People in his ashram followed strict rules of cleanliness.
                </p>
              </div>
            </div>

            <button className="cd-primary" type="button" onClick={() => goToStage(3)}>
              Explore India's symbols <span>→</span>
            </button>
          </section>
        )}

        {stage === 3 && (
          <section className="cd-panel">
            <div className="cd-scene-label">SYMBOLS THAT SPEAK · NATIONAL EMBLEM</div>
            <span className="cd-chip">LOOK BEYOND THE NOTE</span>
            <h3>A symbol of strength and courage</h3>
            <p>
              Take a good look at the three lions standing on a circular
              platform. This is the National Emblem of India.
            </p>

            <div className="cd-emblem-explorer">
              <div className="cd-emblem-glow" />
              <div className="cd-lion-emblem">
                <div className="cd-lion-crowns">♛　♛　♛</div>
                <div className="cd-lion-heads">
                  <span>🦁</span><span>🦁</span><span>🦁</span>
                </div>
                <div className="cd-lion-platform">
                  <span>☸</span>
                </div>
              </div>
              <span className="cd-emblem-caption">THE NATIONAL EMBLEM OF INDIA</span>
            </div>

            <div className="cd-symbol-facts">
              <div>
                <span>🦁</span>
                <div>
                  <strong>Three lions</strong>
                  <p>Represent strength, courage and confidence.</p>
                </div>
              </div>
              <div>
                <span>☸</span>
                <div>
                  <strong>Ashoka Chakra</strong>
                  <p>Can be seen below the lions on the emblem.</p>
                </div>
              </div>
              <div>
                <span>🪪</span>
                <div>
                  <strong>Where can you find it?</strong>
                  <p>You can see the National Emblem in several places and documents, including your Aadhaar card.</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="cd-discovery-button"
              onClick={() => setPopup("lions")}
            >
              🦁 Discover the story of Gir lions
            </button>

            <div className="cd-symbol-challenge">
              <span>🧠 QUICK CHECK</span>
              <h4>What does the National Emblem represent?</h4>
              {[
                "Strength, courage and confidence",
                "Only wealth and power",
                "Food, music and festivals",
              ].map((answer) => (
                <button
                  type="button"
                  key={answer}
                  className={symbolAnswer === answer ? "chosen" : ""}
                  onClick={() => {
                    setSymbolAnswer(answer);
                    setSymbolChecked(false);
                  }}
                >
                  <span>{symbolAnswer === answer ? "●" : "○"}</span>
                  {answer}
                </button>
              ))}
              <button
                type="button"
                className="cd-check-answer"
                disabled={!symbolAnswer}
                onClick={() => setSymbolChecked(true)}
              >
                Check answer
              </button>
              {symbolChecked && (
                <div className={symbolAnswer === "Strength, courage and confidence" ? "cd-correct" : "cd-try-again"}>
                  {symbolAnswer === "Strength, courage and confidence"
                    ? "Correct! You are becoming a symbol detective! ✨"
                    : "Not quite. Look at the three lions and read the clue again."}
                </div>
              )}
            </div>

            <button className="cd-primary" type="button" onClick={() => goToStage(4)}>
              Create your own school emblem <span>→</span>
            </button>
          </section>
        )}

        {stage === 4 && (
          <section className="cd-panel">
            <div className="cd-scene-label">ACTIVITY 4 · DESIGN STUDIO</div>
            <span className="cd-chip">YOUR CREATIVE MISSION</span>
            <h3>Design your school emblem</h3>
            <p>
              Just like the National Emblem, your school emblem can use
              symbols, words, shapes and colours to share a special message.
            </p>

            <div className="cd-emblem-builder">
              <div className="cd-emblem-preview-wrap">
                <span>LIVE PREVIEW</span>
                <div
                  className="cd-custom-emblem"
                  style={{ "--emblem-colour": selectedColour.value }}
                >
                  <div className="cd-custom-emblem-inner">
                    <span className="cd-custom-symbol">{selectedSymbol.icon}</span>
                    <strong>{emblemName.trim() || "YOUR SCHOOL"}</strong>
                    <small>{emblemMotto.trim() || "OUR VALUES, OUR PRIDE"}</small>
                  </div>
                </div>
                <p>{selectedSymbol.meaning}</p>
              </div>

              <div className="cd-builder-controls">
                <label>
                  <strong>1. Name your emblem</strong>
                  <input
                    value={emblemName}
                    onChange={(event) => {
                      setEmblemName(event.target.value);
                      setEmblemFinished(false);
                    }}
                    placeholder="e.g. Green Valley School"
                    maxLength={28}
                  />
                </label>

                <label>
                  <strong>2. Add a short motto</strong>
                  <input
                    value={emblemMotto}
                    onChange={(event) => {
                      setEmblemMotto(event.target.value);
                      setEmblemFinished(false);
                    }}
                    placeholder="e.g. Learn, Grow, Shine"
                    maxLength={35}
                  />
                </label>

                <div className="cd-option-group">
                  <strong>3. Choose a symbol</strong>
                  <div className="cd-symbol-picker">
                    {emblemSymbols.map((symbol) => (
                      <button
                        type="button"
                        key={symbol.id}
                        title={`${symbol.name}: ${symbol.meaning}`}
                        className={emblemSymbol === symbol.id ? "selected" : ""}
                        onClick={() => {
                          setEmblemSymbol(symbol.id);
                          setEmblemFinished(false);
                        }}
                      >
                        {symbol.icon}
                      </button>
                    ))}
                  </div>
                  <small>
                    {selectedSymbol.name}: {selectedSymbol.meaning}
                  </small>
                </div>

                <div className="cd-option-group">
                  <strong>4. Choose a colour</strong>
                  <div className="cd-colour-picker">
                    {emblemColours.map((colour) => (
                      <button
                        type="button"
                        key={colour.id}
                        title={colour.name}
                        aria-label={colour.name}
                        className={emblemColour === colour.id ? "selected" : ""}
                        style={{ "--swatch": colour.value }}
                        onClick={() => {
                          setEmblemColour(colour.id);
                          setEmblemFinished(false);
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="cd-meaning-card">
              <span>💭</span>
              <div>
                <strong>Think about your design</strong>
                <p>
                  What message do you want your emblem to convey?
                  Why did you choose this symbol, shape and colour?
                  Be ready to explain your choices to your classmates.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="cd-primary"
              disabled={!emblemName.trim() || !emblemMotto.trim()}
              onClick={() => setEmblemFinished(true)}
            >
              Complete my emblem <span>✦</span>
            </button>

            {emblemFinished && (
              <div className="cd-emblem-complete">
                <span>🎉</span>
                <div>
                  <strong>Your school emblem is ready!</strong>
                  <p>
                    You chose {selectedSymbol.name.toLowerCase()} to represent
                    {` ${selectedSymbol.meaning.toLowerCase()}`}. Share your
                    emblem and its message with your class.
                  </p>
                </div>
              </div>
            )}
          </section>
        )}

        {stage === 5 && (
          <section className="cd-panel cd-finish">
            <div className="cd-finish-visual">
              <div className="cd-finish-magnifier">🔍</div>
              <span>✦</span><i>✧</i><b>✦</b>
            </div>
            <span className="cd-chip">INVESTIGATION COMPLETE</span>
            <h3>Look closely. Learn something new!</h3>
            <p>
              You explored currency notes, discovered hidden details,
              learned about national symbols and designed a school emblem.
            </p>

            <div className="cd-report">
              <h4>YOUR DETECTIVE REPORT</h4>
              <div><span>01</span> A currency note contains many details about India.</div>
              <div><span>02</span> Gandhi ji appears twice on the note, including a smaller hidden image.</div>
              <div><span>03</span> His spectacles are the symbol of Swachh Bharat Abhiyan.</div>
              <div><span>04</span> Raised features can help people with visual impairment identify notes.</div>
              <div><span>05</span> The National Emblem represents strength, courage and confidence.</div>
              <div><span>06</span> Symbols can tell stories about who we are.</div>
            </div>

            <div className="cd-report-sheet">
              <strong>Your observations</strong>
              <span>{filledObservations.length} of 9 recorded</span>
              {filledObservations.length > 0 ? (
                filledObservations.map((item) => (
                  <div key={item.key}>
                    <b>{item.label}:</b> {observed[item.key]}
                  </div>
                ))
              ) : (
                <p>You can revisit the inspection desk to add your observations.</p>
              )}
            </div>

            <div className="cd-finish-actions">
              <button className="cd-primary" type="button" onClick={restart}>
                ↻ Explore again
              </button>
              <button className="cd-secondary" type="button" onClick={() => goToStage(1)}>
                Return to inspection
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="cd-footer">
        <button type="button" disabled={stage === 0} onClick={() => goToStage(stage - 1)}>
          ← Previous
        </button>
        <span>STAGE {stage + 1} / 6</span>
        <button type="button" disabled={stage === 5} onClick={() => goToStage(stage + 1)}>
          Next →
        </button>
      </footer>

      {popup && (
        <div className="cd-popup-backdrop" onClick={() => setPopup("")}>
          <div
            className="cd-popup"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="cd-popup-close"
              onClick={() => setPopup("")}
              aria-label="Close"
            >
              ×
            </button>
            <span className="cd-popup-icon">{discoveries[popup].icon}</span>
            <span className="cd-popup-label">{discoveries[popup].label}</span>
            <h3>{discoveries[popup].title}</h3>
            <p>{discoveries[popup].text}</p>
            <div className="cd-popup-extra">
              <span>✦</span>
              {discoveries[popup].extra}
            </div>
            <button type="button" className="cd-primary" onClick={() => setPopup("")}>
              Back to exploring
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CurrencyDetective;
