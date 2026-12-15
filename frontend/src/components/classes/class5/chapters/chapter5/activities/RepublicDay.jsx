
import React, { useEffect, useState } from "react";
import "./RepublicDay.css";

const flagFacts = [
  {
    name: "Saffron",
    hindi: "Kesari",
    meaning: "Strength and courage",
    detail:
      "The top saffron band of our National Flag represents strength and courage.",
    color: "#f39a42",
    symbol: "✦",
  },
  {
    name: "White",
    hindi: "Safed",
    meaning: "Peace and truth",
    detail:
      "The middle white band represents peace and truth.",
    color: "#fffaf0",
    symbol: "☼",
  },
  {
    name: "Green",
    hindi: "Hara",
    meaning: "Growth and prosperity",
    detail:
      "The green band at the bottom represents growth and prosperity.",
    color: "#278b63",
    symbol: "❋",
  },
];

const paradeUnits = [
  {
    id: "army",
    name: "Indian Army",
    emoji: "🪖",
    color: "#607c4d",
    description:
      "The Army protects our country on land.",
    fact: "Soldiers of the Army march together in disciplined formations.",
  },
  {
    id: "navy",
    name: "Indian Navy",
    emoji: "⚓",
    color: "#367d9e",
    description:
      "The Navy protects our country at sea.",
    fact: "The Navy safeguards India's maritime interests.",
  },
  {
    id: "airforce",
    name: "Indian Air Force",
    emoji: "✈️",
    color: "#6685bd",
    description:
      "The Air Force protects our skies.",
    fact: "Aircraft displays are among the highlights of the parade.",
  },
  {
    id: "paramilitary",
    name: "Paramilitary and other forces",
    emoji: "🎖️",
    color: "#a27a4b",
    description:
      "Other forces also contribute to the security of our country.",
    fact: "They support the safety and security of the nation.",
  },
];

const anthemAnswers = {
  rivers: ["Ganga", "Yamuna"],
  mountains: ["Vindhya", "Himachala"],
};

const participationOptions = [
  "Singing the National Anthem",
  "Marching in a school parade",
  "Dancing in a cultural programme",
  "Representing my state's tableau",
  "Making decorations and posters",
  "Helping organise the celebration",
];

const tableauElements = [
  "Traditional clothing",
  "Local food",
  "Folk dance",
  "Famous monument",
  "Festival",
  "Local art or craft",
  "Famous landscape",
  "Traditional music",
];

function RepublicDay() {
  const [stage, setStage] = useState(0);
  const [flagIndex, setFlagIndex] = useState(0);
  const [selectedForce, setSelectedForce] = useState("army");
  const [selectedRivers, setSelectedRivers] = useState([]);
  const [selectedMountains, setSelectedMountains] = useState([]);
  const [anthemChecked, setAnthemChecked] = useState(false);
  const [participation, setParticipation] = useState([]);
  const [schoolEvents, setSchoolEvents] = useState("");
  const [watchedParade, setWatchedParade] = useState("");
  const [paradeFavourite, setParadeFavourite] = useState("");
  const [stateName, setStateName] = useState("");
  const [tableauTitle, setTableauTitle] = useState("");
  const [tableauItems, setTableauItems] = useState([]);
  const [tableauMessage, setTableauMessage] = useState(false);

  const stages = [
    "Assembly",
    "The Tricolour",
    "The Parade",
    "National Anthem",
    "My Participation",
    "State Tableau",
    "My Learning",
  ];

  const currentForce = paradeUnits.find(
    (unit) => unit.id === selectedForce
  );

  const toggleItem = (value, list, setter) => {
    setter(
      list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value]
    );
  };

  const correctRivers = anthemAnswers.rivers.every((name) =>
    selectedRivers.includes(name)
  );

  const correctMountains = anthemAnswers.mountains.every((name) =>
    selectedMountains.includes(name)
  );

  const riverExact =
    correctRivers && selectedRivers.length === anthemAnswers.rivers.length;

  const mountainExact =
    correctMountains &&
    selectedMountains.length === anthemAnswers.mountains.length;

  const anthemCorrect = riverExact && mountainExact;

  function nextStage() {
    setStage((previous) => Math.min(previous + 1, stages.length - 1));
  }

  function previousStage() {
    setStage((previous) => Math.max(previous - 1, 0));
  }

  function restartJourney() {
    setStage(0);
    setFlagIndex(0);
    setSelectedForce("army");
    setSelectedRivers([]);
    setSelectedMountains([]);
    setAnthemChecked(false);
    setParticipation([]);
    setSchoolEvents("");
    setWatchedParade("");
    setParadeFavourite("");
    setStateName("");
    setTableauTitle("");
    setTableauItems([]);
    setTableauMessage(false);
  }

  useEffect(() => {
    if (stage !== 0) return;

    const timer = setTimeout(() => {
      document
        .querySelector(".rd-assembly")
        ?.classList.add("rd-assembly-ready");
    }, 1800);

    return () => clearTimeout(timer);
  }, [stage]);

  return (
    <div className="rd">
      <div className="rd-topbar">
        <div>
          <span className="rd-eyebrow">YOUR LEARNING JOURNEY</span>
          <h2>A Special Day in School</h2>
        </div>
        <div className="rd-day-badge">
          <span>26</span>
          JANUARY
        </div>
      </div>

      <div className="rd-stage-nav">
        {stages.map((item, index) => (
          <button
            key={item}
            className={`rd-stage-dot ${
              stage === index ? "active" : ""
            } ${stage > index ? "completed" : ""}`}
            onClick={() => setStage(index)}
            title={item}
            type="button"
          >
            <span>{stage > index ? "✓" : `0${index + 1}`}</span>
            <small>{item}</small>
          </button>
        ))}
      </div>

      <div className="rd-stage-content" key={stage}>
        {stage === 0 && (
          <section className="rd-panel rd-assembly">
            <div className="rd-panel-label">SCENE 01 · THE SCHOOL MORNING</div>

            <div className="rd-assembly-scene">
              <div className="rd-sun">☀</div>
              <div className="rd-cloud rd-cloud-one">☁</div>
              <div className="rd-cloud rd-cloud-two">☁</div>

              <div className="rd-school">
                <div className="rd-school-roof" />
                <div className="rd-school-body">
                  <div className="rd-school-name">OUR SCHOOL</div>
                  <div className="rd-school-windows">
                    <i /><i /><i />
                  </div>
                  <div className="rd-school-door" />
                </div>
              </div>

              <div className="rd-flagpole">
                <div className="rd-flag">
                  <span />
                  <span className="rd-flag-chakra">☸</span>
                  <span />
                </div>
              </div>

              <div className="rd-students">
                {["#e58c65", "#5f91a4", "#8c9e65", "#bd8caa", "#d5a64e"].map(
                  (color, index) => (
                    <div
                      className="rd-student"
                      style={{ "--student-color": color, "--delay": `${index * 0.16}s` }}
                      key={index}
                    >
                      <i />
                      <b />
                    </div>
                  )
                )}
              </div>

              <div className="rd-ground" />
              <div className="rd-scene-caption">
                <span>THE SCHOOL ASSEMBLY</span>
                <strong>26 January · Republic Day</strong>
              </div>
            </div>

            <div className="rd-story-copy">
              <span className="rd-chip">LET'S BEGIN</span>
              <h3>A special morning at school!</h3>
              <p>
                It is 26 January, our Republic Day. Students arrive early
                and gather in lines around the flagpole. The folded
                Tricolour is tied at the top, and flowers decorate the
                ground around it.
              </p>
              <p>
                The head teacher pulls the rope. The National Flag
                unfurls to the rhythm of drums and claps. Everyone sings
                the National Anthem together with pride and unity.
              </p>
              <div className="rd-notice">
                <span>✦</span>
                Imagine standing with your classmates during this special
                moment!
              </div>
            </div>

            <button className="rd-primary" onClick={nextStage} type="button">
              Explore the Tricolour <span>→</span>
            </button>
          </section>
        )}

        {stage === 1 && (
          <section className="rd-panel">
            <div className="rd-panel-label">SCENE 02 · THE NATIONAL FLAG</div>
            <div className="rd-flag-intro">
              <div>
                <span className="rd-chip">DISCOVER</span>
                <h3>Meet the Tricolour</h3>
                <p>
                  Our National Flag has three horizontal bands and a
                  blue Ashoka Chakra in the centre. Explore each colour
                  to discover what it represents.
                </p>
              </div>

              <div className="rd-big-flag">
                <div className="rd-big-saffron" />
                <div className="rd-big-white">
                  <span>☸</span>
                </div>
                <div className="rd-big-green" />
              </div>
            </div>

            <div className="rd-flag-tabs">
              {flagFacts.map((fact, index) => (
                <button
                  key={fact.name}
                  className={flagIndex === index ? "selected" : ""}
                  onClick={() => setFlagIndex(index)}
                  type="button"
                >
                  <i style={{ background: fact.color }} />
                  {fact.name}
                </button>
              ))}
            </div>

            <div className="rd-flag-fact" key={flagIndex}>
              <div
                className="rd-flag-symbol"
                style={{ background: flagFacts[flagIndex].color }}
              >
                {flagFacts[flagIndex].symbol}
              </div>
              <div>
                <span>{flagFacts[flagIndex].hindi}</span>
                <h4>{flagFacts[flagIndex].name}</h4>
                <strong>{flagFacts[flagIndex].meaning}</strong>
                <p>{flagFacts[flagIndex].detail}</p>
              </div>
            </div>

            <div className="rd-chakra-note">
              <span>☸</span>
              <div>
                <strong>The Ashoka Chakra</strong>
                <p>
                  The blue Ashoka Chakra is at the centre of the white band.
                  It represents duty (dharma).
                </p>
              </div>
            </div>

            <div className="rd-fun-fact">
              <span>QUICK CHECK</span>
              <p>
                Which colour of the National Flag represents peace and truth?
              </p>
              <div className="rd-answer-row">
                {["Saffron", "White", "Green"].map((answer) => (
                  <button
                    key={answer}
                    type="button"
                    className={
                      answer === "White" ? "rd-answer-correct" : ""
                    }
                    onClick={(event) => {
                      const buttons = event.currentTarget.parentElement.querySelectorAll("button");
                      buttons.forEach((button) => {
                        button.classList.remove("rd-answer-picked");
                        button.classList.remove("rd-answer-wrong");
                      });
                      event.currentTarget.classList.add("rd-answer-picked");
                      if (answer !== "White") {
                        event.currentTarget.classList.add("rd-answer-wrong");
                      }
                    }}
                  >
                    {answer}
                  </button>
                ))}
              </div>
              <small>Choose an answer to check your understanding.</small>
            </div>

            <button className="rd-primary" onClick={nextStage} type="button">
              Explore the Republic Day parade <span>→</span>
            </button>
          </section>
        )}

        {stage === 2 && (
          <section className="rd-panel">
            <div className="rd-panel-label">SCENE 03 · REPUBLIC DAY IN DELHI</div>
            <div className="rd-parade-banner">
              <div>
                <span className="rd-chip">NEW DELHI</span>
                <h3>A parade full of pride!</h3>
                <p>
                  The Republic Day parade in New Delhi is a grand celebration.
                  It features aircraft, state tableaux, cultural programmes
                  and India's Defence Forces.
                </p>
              </div>
              <div className="rd-parade-sky">
                <span className="rd-plane plane-one">✈</span>
                <span className="rd-plane plane-two">✈</span>
                <span className="rd-parade-sun">☀</span>
                <div className="rd-parade-road">
                  <i /><i /><i /><i /><i />
                </div>
              </div>
            </div>

            <h4 className="rd-section-title">Meet the forces in the parade</h4>
            <p className="rd-helper">
              Select each group to discover its role.
            </p>

            <div className="rd-force-grid">
              {paradeUnits.map((unit) => (
                <button
                  key={unit.id}
                  type="button"
                  className={`rd-force-card ${
                    selectedForce === unit.id ? "active" : ""
                  }`}
                  onClick={() => setSelectedForce(unit.id)}
                  style={{ "--force-color": unit.color }}
                >
                  <span>{unit.emoji}</span>
                  <strong>{unit.name}</strong>
                  <small>{selectedForce === unit.id ? "Selected" : "Explore →"}</small>
                </button>
              ))}
            </div>

            <div className="rd-force-detail" key={selectedForce}>
              <span>{currentForce.emoji}</span>
              <div>
                <h4>{currentForce.name}</h4>
                <p>{currentForce.description}</p>
                <small>{currentForce.fact}</small>
              </div>
            </div>

            <div className="rd-tableau-preview">
              <div className="rd-mini-tableau">
                <span>🎭</span><span>🥁</span><span>🛕</span>
              </div>
              <div>
                <strong>State tableaux and cultural programmes</strong>
                <p>
                  Different states present their special features through
                  colourful tableaux and cultural performances.
                </p>
              </div>
            </div>

            <button className="rd-primary" onClick={nextStage} type="button">
              Try the National Anthem activity <span>→</span>
            </button>
          </section>
        )}

        {stage === 3 && (
          <section className="rd-panel">
            <div className="rd-panel-label">SCENE 04 · LISTEN AND EXPLORE</div>
            <span className="rd-chip">GEOGRAPHY MEETS MUSIC</span>
            <h3>Discover places in our National Anthem</h3>
            <p className="rd-intro-text">
              We sing the National Anthem together on Republic Day.
              It mentions rivers and mountain ranges. Can you identify them?
            </p>

            <div className="rd-anthem-visual">
              <div className="rd-river-art">
                <span>〰</span>
                <strong>RIVERS</strong>
                <small>Flowing through our land</small>
              </div>
              <div className="rd-mountain-art">
                <span>▲ ▲ ▲</span>
                <strong>MOUNTAIN RANGES</strong>
                <small>Rising across our land</small>
              </div>
            </div>

            <div className="rd-question">
              <div className="rd-question-head">
                <span>01</span>
                <div>
                  <h4>Which rivers are mentioned?</h4>
                  <p>Select both correct answers.</p>
                </div>
              </div>
              <div className="rd-choice-grid">
                {["Ganga", "Yamuna", "Narmada", "Krishna"].map((name) => (
                  <button
                    type="button"
                    key={name}
                    className={selectedRivers.includes(name) ? "chosen" : ""}
                    onClick={() =>
                      toggleItem(name, selectedRivers, setSelectedRivers)
                    }
                  >
                    {selectedRivers.includes(name) ? "✓ " : "+ "}
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="rd-question">
              <div className="rd-question-head">
                <span>02</span>
                <div>
                  <h4>Which mountain ranges are mentioned?</h4>
                  <p>Select both correct answers.</p>
                </div>
              </div>
              <div className="rd-choice-grid">
                {["Vindhya", "Himachala", "Aravalli", "Satpura"].map((name) => (
                  <button
                    type="button"
                    key={name}
                    className={selectedMountains.includes(name) ? "chosen" : ""}
                    onClick={() =>
                      toggleItem(name, selectedMountains, setSelectedMountains)
                    }
                  >
                    {selectedMountains.includes(name) ? "✓ " : "+ "}
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <button
              className="rd-primary"
              type="button"
              onClick={() => setAnthemChecked(true)}
              disabled={!selectedRivers.length || !selectedMountains.length}
            >
              Check my answers <span>→</span>
            </button>

            {anthemChecked && (
              <div className={`rd-feedback ${anthemCorrect ? "success" : "try-again"}`}>
                <strong>
                  {anthemCorrect ? "Wonderful! You found them all. 🎉" : "Good try! Let's check again."}
                </strong>
                <p>
                  Rivers: Ganga and Yamuna. Mountain ranges: Vindhya and
                  Himachala.
                </p>
                {!anthemCorrect && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRivers([]);
                      setSelectedMountains([]);
                      setAnthemChecked(false);
                    }}
                  >
                    Try again
                  </button>
                )}
              </div>
            )}

            <button className="rd-primary rd-secondary-action" onClick={nextStage} type="button">
              Continue <span>→</span>
            </button>
          </section>
        )}

        {stage === 4 && (
          <section className="rd-panel">
            <div className="rd-panel-label">SCENE 05 · YOUR TURN</div>
            <span className="rd-chip">THINK · IMAGINE · PARTICIPATE</span>
            <h3>How would you celebrate Republic Day?</h3>
            <p className="rd-intro-text">
              The textbook asks us to think about the activities we would
              like to participate in on Republic Day. Choose as many as you like.
            </p>

            <div className="rd-participation-grid">
              {participationOptions.map((item, index) => (
                <button
                  type="button"
                  key={item}
                  className={participation.includes(item) ? "selected" : ""}
                  onClick={() =>
                    toggleItem(item, participation, setParticipation)
                  }
                >
                  <span>{["🎤", "🥁", "💃", "🎨", "🌼", "🤝"][index]}</span>
                  <strong>{item}</strong>
                  <i>{participation.includes(item) ? "✓" : "+"}</i>
                </button>
              ))}
            </div>

            <div className="rd-reflection">
              <label htmlFor="school-events">
                What special events or activities take place at your school
                on Republic Day?
              </label>
              <textarea
                id="school-events"
                value={schoolEvents}
                onChange={(event) => setSchoolEvents(event.target.value)}
                placeholder="At my school, we..."
                rows={3}
              />

              <label htmlFor="watched-parade">
                Have you watched the Republic Day parade in Delhi on television?
              </label>
              <div className="rd-answer-row">
                {["Yes", "No", "Not yet"].map((answer) => (
                  <button
                    type="button"
                    key={answer}
                    className={watchedParade === answer ? "rd-answer-picked" : ""}
                    onClick={() => setWatchedParade(answer)}
                  >
                    {answer}
                  </button>
                ))}
              </div>

              <label htmlFor="parade-favourite">
                If yes, what did you like the most about it?
              </label>
              <textarea
                id="parade-favourite"
                value={paradeFavourite}
                onChange={(event) => setParadeFavourite(event.target.value)}
                placeholder="I liked..."
                rows={2}
              />
            </div>

            <div className="rd-selection-summary">
              <strong>Your Republic Day choices</strong>
              <p>
                {participation.length
                  ? participation.join(" · ")
                  : "Choose the activities you would enjoy."}
              </p>
            </div>

            <button className="rd-primary" onClick={nextStage} type="button">
              Create a state tableau <span>→</span>
            </button>
          </section>
        )}

        {stage === 5 && (
          <section className="rd-panel">
            <div className="rd-panel-label">SCENE 06 · TEXTBOOK ACTIVITY 1</div>
            <span className="rd-chip">CREATIVE STUDIO</span>
            <h3>Build your state's tableau!</h3>
            <p className="rd-intro-text">
              The textbook asks you to discuss and list the different items
              in your state's tableau, then make a poster or model of it.
              Let's plan yours!
            </p>

            <div className="rd-tableau-workspace">
              <div className="rd-tableau-form">
                <label htmlFor="state-name">Which state will you represent?</label>
                <input
                  id="state-name"
                  value={stateName}
                  onChange={(event) => {
                    setStateName(event.target.value);
                    setTableauMessage(false);
                  }}
                  placeholder="Enter your state name"
                />

                <label htmlFor="tableau-title">Give your tableau a title</label>
                <input
                  id="tableau-title"
                  value={tableauTitle}
                  onChange={(event) => {
                    setTableauTitle(event.target.value);
                    setTableauMessage(false);
                  }}
                  placeholder="Example: Colours of my state"
                />

                <label>What will you include?</label>
                <p className="rd-helper">
                  Select features that represent your state.
                </p>

                <div className="rd-tableau-options">
                  {tableauElements.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={tableauItems.includes(item) ? "selected" : ""}
                      onClick={() => {
                        toggleItem(item, tableauItems, setTableauItems);
                        setTableauMessage(false);
                      }}
                    >
                      {tableauItems.includes(item) ? "✓" : "+"} {item}
                    </button>
                  ))}
                </div>

                <button
                  className="rd-primary"
                  type="button"
                  disabled={!stateName.trim() || !tableauTitle.trim() || !tableauItems.length}
                  onClick={() => setTableauMessage(true)}
                >
                  Create my tableau plan <span>✦</span>
                </button>
              </div>

              <div className="rd-tableau-canvas">
                <div className="rd-canvas-sky">
                  <span>☀</span>
                  <i>☁</i>
                </div>
                <div className="rd-canvas-hills" />
                <div className="rd-canvas-stage">
                  <span>🎭</span>
                  <span>🎨</span>
                  <span>🥁</span>
                </div>
                <div className="rd-canvas-ground" />
                <div className="rd-canvas-caption">
                  <small>MY STATE TABLEAU</small>
                  <strong>{tableauTitle || "Your title will appear here"}</strong>
                  <span>{stateName || "Your state"}</span>
                </div>
              </div>
            </div>

            {tableauMessage && (
              <div className="rd-feedback success">
                <strong>Your tableau plan is ready! ✨</strong>
                <p>
                  You are representing {stateName} with{" "}
                  {tableauItems.join(", ")}. Now use your ideas to make a
                  poster or a physical model with your group.
                </p>
              </div>
            )}

            <button className="rd-primary" onClick={nextStage} type="button">
              Finish this learning journey <span>→</span>
            </button>
          </section>
        )}

        {stage === 6 && (
          <section className="rd-panel rd-finish">
            <div className="rd-finish-art">
              <span className="rd-finish-star star-one">✦</span>
              <span className="rd-finish-star star-two">✧</span>
              <div className="rd-finish-flag">
                <i /><i /><i />
                <b>☸</b>
              </div>
              <span className="rd-finish-star star-three">✦</span>
            </div>

            <span className="rd-chip">JOURNEY COMPLETE</span>
            <h3>One flag. Many stories. One country.</h3>
            <p>
              You explored Republic Day celebrations, the National Flag,
              the parade, the National Anthem and your state's tableau.
              Every celebration reminds us of the pride and unity we share.
            </p>

            <div className="rd-recap">
              {[
                "26 January is celebrated as Republic Day.",
                "The Tricolour has saffron, white and green bands.",
                "The Ashoka Chakra represents duty (dharma).",
                "The Delhi parade features forces, aircraft, tableaux and cultural programmes.",
                "The National Anthem mentions Ganga, Yamuna, Vindhya and Himachala.",
              ].map((item, index) => (
                <div key={index}>
                  <span>0{index + 1}</span>
                  {item}
                </div>
              ))}
            </div>

            <div className="rd-finish-actions">
              <button className="rd-primary" onClick={restartJourney} type="button">
                ↻ Explore again
              </button>
              <button
                className="rd-outline"
                onClick={() => setStage(0)}
                type="button"
              >
                Back to beginning
              </button>
            </div>
          </section>
        )}
      </div>

      <div className="rd-footer-nav">
        <button
          type="button"
          onClick={previousStage}
          disabled={stage === 0}
        >
          ← Previous
        </button>
        <span>{stage + 1} / {stages.length}</span>
        <button
          type="button"
          onClick={nextStage}
          disabled={stage === stages.length - 1}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

export default RepublicDay;
