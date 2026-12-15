import React, { useEffect, useState } from "react";
import "./FireSafety.css";

const drillSteps = [
  {
    number: "01",
    title: "Stay calm and move to the nearest exit",
    detail:
      "Move quickly and calmly towards the nearest safe exit route. Do not panic and do not run.",
    reminder: "Walk calmly. Listen to your teacher.",
    visual: "exit",
    duration: 8,
  },
  {
    number: "02",
    title: "Stay low under smoke",
    detail:
      "If there is smoke, crawl low under it with your mouth covered to breathe cleaner air.",
    reminder: "Stay low and follow the safe route.",
    visual: "smoke",
    duration: 8,
  },
  {
    number: "03",
    title: "Never hide",
    detail:
      "Do not hide in closets or bathrooms. Move towards the safe exit route.",
    reminder: "Stay visible and follow the evacuation instructions.",
    visual: "hide",
    duration: 7,
  },
  {
    number: "04",
    title: "Help others only if it is safe",
    detail:
      "Help others if it is safe to do so. Once you are outside, never return to the building.",
    reminder: "Never go back inside to collect belongings or find someone.",
    visual: "help",
    duration: 8,
  },
  {
    number: "05",
    title: "Reach the assembly point",
    detail:
      "Go to your school's designated assembly point and stay with your group.",
    reminder: "Stay together. Do not wander away.",
    visual: "assembly",
    duration: 7,
  },
  {
    number: "06",
    title: "Tell a teacher if someone is missing or injured",
    detail:
      "Once at the assembly point, immediately alert staff or teachers if anyone is missing or injured.",
    reminder:
      "Tell the responsible adults. Do not search the building yourself.",
    visual: "teacher",
    duration: 8,
  },
];

const situations = [
  {
    question: "You hear the fire alarm during class. What should you do?",
    options: [
      "Stay calm and follow the teacher towards the safe exit",
      "Run and push everyone",
      "Hide under your desk",
    ],
    answer: 0,
    explanation:
      "Stay calm, listen to your teacher and move quickly without running or pushing.",
  },
  {
    question: "You notice smoke in the corridor. What should you remember?",
    options: [
      "Stand tall and walk through the smoke",
      "Stay low under smoke and follow the safe exit route",
      "Go back to the classroom",
    ],
    answer: 1,
    explanation:
      "The textbook teaches us to crawl low under smoke with our mouth covered to breathe cleaner air. Follow the safe exit route.",
  },
  {
    question: "You have reached the assembly point. What should you do?",
    options: [
      "Go back inside for your school bag",
      "Leave your group and go home",
      "Stay with your group",
    ],
    answer: 2,
    explanation:
      "Stay with your group at the assembly point. Never return to the building once outside.",
  },
  {
    question: "Your friend is missing from the group. What should you do?",
    options: [
      "Go back inside and search",
      "Immediately tell a teacher or staff member",
      "Wait silently",
    ],
    answer: 1,
    explanation:
      "Tell staff or teachers immediately if anyone is missing or injured. Never search the building yourself.",
  },
  {
    question: "Where should you hide during a fire?",
    options: [
      "Inside a closet",
      "Inside a bathroom",
      "Do not hide; follow the safe exit route",
    ],
    answer: 2,
    explanation:
      "Never hide in closets or bathrooms. Follow the evacuation instructions.",
  },
];

const safetyLocations = [
  {
    id: "extinguisher",
    title: "Fire extinguisher",
    description:
      "A fire extinguisher is emergency safety equipment. Learn where it is kept in your school with your teacher.",
    x: 26,
    y: 43,
  },
  {
    id: "assembly",
    title: "Assembly point",
    description:
      "This is the designated safe gathering place where students stay with their group after evacuation.",
    x: 76,
    y: 74,
  },
  {
    id: "exit",
    title: "Exit route",
    description:
      "Know the safe exit routes from your classroom and school. Follow your teacher's instructions.",
    x: 52,
    y: 38,
  },
  {
    id: "teacher",
    title: "Teacher / safety coordinator",
    description:
      "Teachers and responsible staff guide the evacuation and receive information about anyone missing or injured.",
    x: 65,
    y: 56,
  },
];

function useCountdown(active, seconds, onComplete) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    setRemaining(seconds);
  }, [seconds]);

  useEffect(() => {
    if (!active) return undefined;
    if (remaining <= 0) {
      onComplete();
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setRemaining((value) => value - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [active, remaining, onComplete]);

  return remaining;
}

function FireSafety() {
  const [tab, setTab] = useState("intro");
  const [introStage, setIntroStage] = useState(0);
  const [introAuto, setIntroAuto] = useState(true);

  const [foundLocations, setFoundLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);

  const [drillIndex, setDrillIndex] = useState(0);
  const [drillRunning, setDrillRunning] = useState(false);
  const [drillComplete, setDrillComplete] = useState(false);
  const [drillElapsed, setDrillElapsed] = useState(0);

  const [situationIndex, setSituationIndex] = useState(0);
  const [situationChoice, setSituationChoice] = useState(null);
  const [situationScore, setSituationScore] = useState(0);
  const [situationsDone, setSituationsDone] = useState(false);

  const [cardIndex, setCardIndex] = useState(0);
  const [cardRevealed, setCardRevealed] = useState(false);

  const [finalIndex, setFinalIndex] = useState(0);
  const [finalChoice, setFinalChoice] = useState(null);
  const [finalScore, setFinalScore] = useState(0);
  const [finalDone, setFinalDone] = useState(false);

  const introScenes = [
    {
      title: "Being prepared makes us safer",
      text: "Fire emergencies may not happen often, but knowing what to do helps everyone feel safer and more confident.",
      tag: "PREPAREDNESS MATTERS",
    },
    {
      title: "Know your school's safety places",
      text: "With your teacher, find the fire extinguisher, learn the exit routes and identify the assembly point.",
      tag: "KNOW YOUR SCHOOL",
    },
    {
      title: "Stay calm and follow the drill",
      text: "A fire drill helps students practise how to leave the building safely and stay together.",
      tag: "PRACTISE WITH YOUR TEACHER",
    },
  ];

  const currentDrill = drillSteps[drillIndex];

  const nextDrillStep = React.useCallback(() => {
    setDrillElapsed((value) => value + currentDrill.duration);
    if (drillIndex >= drillSteps.length - 1) {
      setDrillRunning(false);
      setDrillComplete(true);
    } else {
      setDrillIndex((value) => value + 1);
    }
  }, [currentDrill.duration, drillIndex]);

  const drillRemaining = useCountdown(
    drillRunning,
    currentDrill.duration,
    nextDrillStep,
  );

  useEffect(() => {
    if (tab !== "intro" || !introAuto) return undefined;
    const timer = window.setInterval(() => {
      setIntroStage((current) => {
        if (current >= introScenes.length - 1) {
          setIntroAuto(false);
          return current;
        }
        return current + 1;
      });
    }, 5500);
    return () => window.clearInterval(timer);
  }, [tab, introAuto, introScenes.length]);

  useEffect(() => {
    if (situationChoice === null || situationsDone) return undefined;
    const timer = window.setTimeout(() => {
      if (situationIndex === situations.length - 1) {
        setSituationsDone(true);
      } else {
        setSituationIndex((value) => value + 1);
        setSituationChoice(null);
      }
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [situationChoice, situationsDone, situationIndex]);

  useEffect(() => {
    if (finalChoice === null || finalDone) return undefined;
    const timer = window.setTimeout(() => {
      if (finalIndex === situations.length - 1) {
        setFinalDone(true);
      } else {
        setFinalIndex((value) => value + 1);
        setFinalChoice(null);
      }
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [finalChoice, finalDone, finalIndex]);

  function startDrill() {
    setDrillIndex(0);
    setDrillElapsed(0);
    setDrillComplete(false);
    setDrillRunning(true);
  }

  function pauseDrill() {
    setDrillRunning(false);
  }

  function resumeDrill() {
    setDrillRunning(true);
  }

  function restartDrill() {
    setDrillIndex(0);
    setDrillElapsed(0);
    setDrillComplete(false);
    setDrillRunning(false);
  }

  function revealLocation(location) {
    setSelectedLocation(location);
    setFoundLocations((current) =>
      current.includes(location.id) ? current : [...current, location.id],
    );
  }

  function answerSituation(index) {
    if (situationChoice !== null) return;
    setSituationChoice(index);
    if (index === situations[situationIndex].answer) {
      setSituationScore((value) => value + 1);
    }
  }

  function answerFinal(index) {
    if (finalChoice !== null) return;
    setFinalChoice(index);
    if (index === situations[finalIndex].answer) {
      setFinalScore((value) => value + 1);
    }
  }

  function restartSituations() {
    setSituationIndex(0);
    setSituationChoice(null);
    setSituationScore(0);
    setSituationsDone(false);
  }

  function restartFinal() {
    setFinalIndex(0);
    setFinalChoice(null);
    setFinalScore(0);
    setFinalDone(false);
  }

  const currentSituation = situations[situationIndex];
  const currentFinal = situations[finalIndex];

  return (
    <div className="fs">
      <header className="fs-hero">
        <div className="fs-hero-copy">
          <span className="fs-eyebrow">CHAPTER 4 · TOPIC 7</span>
          <h1>
            Fire
            <br />
            Safety
          </h1>
          <h2>Ready. Calm. Safe.</h2>
          <p>
            Welcome, Safety Explorer! Learn how to prepare for an emergency,
            follow a fire drill and stay with your group.
          </p>
          <button className="fs-primary" onClick={() => setTab("intro")}>
            Begin safety mission <span>→</span>
          </button>
          <div className="fs-hero-points">
            <span>
              <i /> Learn
            </span>
            <span>
              <i /> Practise
            </span>
            <span>
              <i /> Stay safe
            </span>
          </div>
        </div>

        <div className="fs-hero-scene" aria-hidden="true">
          <div className="fs-sun" />
          <div className="fs-building">
            <div className="fs-roof" />
            <div className="fs-building-body">
              <i />
              <i />
              <b />
            </div>
            <span>OUR SCHOOL</span>
          </div>
          <div className="fs-path">
            <i />
            <i />
            <i />
          </div>
          <div className="fs-exit-sign">
            <span>EXIT</span>
            <b>→</b>
          </div>
          <div className="fs-person person-one">
            <i />
            <b />
          </div>
          <div className="fs-person person-two">
            <i />
            <b />
          </div>
          <div className="fs-assembly-flag">SAFE ASSEMBLY</div>
          <div className="fs-hero-cloud cloud-one" />
          <div className="fs-hero-cloud cloud-two" />
        </div>
      </header>

      <nav className="fs-tabs">
        <button
          className={tab === "intro" ? "active" : ""}
          onClick={() => setTab("intro")}
        >
          <span>01</span> Safety Story
        </button>
        <button
          className={tab === "explore" ? "active" : ""}
          onClick={() => setTab("explore")}
        >
          <span>02</span> School Explorer
        </button>
        <button
          className={tab === "drill" ? "active" : ""}
          onClick={() => setTab("drill")}
        >
          <span>03</span> Fire Drill Simulator
        </button>
        <button
          className={tab === "situations" ? "active" : ""}
          onClick={() => setTab("situations")}
        >
          <span>04</span> Safety Game
        </button>
        <button
          className={tab === "cards" ? "active" : ""}
          onClick={() => setTab("cards")}
        >
          <span>05</span> Safety Cards
        </button>
        <button
          className={tab === "final" ? "active" : ""}
          onClick={() => setTab("final")}
        >
          <span>06</span> Final Challenge
        </button>
      </nav>

      {tab === "intro" && (
        <section className="fs-section">
          <div className="fs-heading">
            <span className="fs-kicker">MISSION 01 · GET READY</span>
            <h2>Why is fire safety important?</h2>
            <p>
              Watch the school story and discover why being prepared matters.
            </p>
          </div>

          <div className="fs-story-card">
            <div className="fs-story-scene">
              <div className="fs-story-sky" />
              <div className="fs-story-school">
                <div className="roof" />
                <div className="body">
                  <i />
                  <i />
                  <b />
                </div>
                <span>CLASSROOM</span>
              </div>
              <div className={`fs-story-route stage-${introStage}`}>
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="fs-story-exit">EXIT</div>
              <div className="fs-story-students">
                <i />
                <i />
                <i />
              </div>
              <div className="fs-story-cloud" />
              <span className="fs-story-tag">
                {introScenes[introStage].tag}
              </span>
            </div>
            <div className="fs-story-content">
              <div className="fs-dots">
                {introScenes.map((scene, index) => (
                  <button
                    key={scene.title}
                    className={
                      index === introStage
                        ? "current"
                        : index < introStage
                          ? "done"
                          : ""
                    }
                    onClick={() => {
                      setIntroStage(index);
                      setIntroAuto(false);
                    }}
                    aria-label={`Scene ${index + 1}`}
                  />
                ))}
              </div>
              <span className="fs-kicker">SCENE {introStage + 1} OF 3</span>
              <h3>{introScenes[introStage].title}</h3>
              <p>{introScenes[introStage].text}</p>
              <div className="fs-reminder">
                <strong>Remember</strong>
                <span>
                  Fire safety begins with preparation and listening to
                  responsible adults.
                </span>
              </div>
              <div className="fs-actions">
                <button
                  className="fs-secondary"
                  onClick={() => {
                    setIntroStage(0);
                    setIntroAuto(true);
                  }}
                >
                  Replay ↺
                </button>
                <button
                  className="fs-primary"
                  onClick={() => setIntroAuto((value) => !value)}
                >
                  {introAuto ? "Ⅱ Pause" : "▶ Continue"}
                </button>
                <button
                  className="fs-next"
                  onClick={() => {
                    setIntroStage((value) => (value + 1) % 3);
                    setIntroAuto(false);
                  }}
                >
                  Next →
                </button>
              </div>
              <small>
                {introAuto
                  ? "Scenes advance automatically."
                  : "Continue when you are ready."}
              </small>
            </div>
          </div>

          <div className="fs-info-grid">
            <article>
              <span className="fs-info-icon extinguisher-icon" />
              <strong>Know the equipment</strong>
              <p>Learn where your school's fire extinguisher is kept.</p>
            </article>
            <article>
              <span className="fs-info-icon exit-icon" />
              <strong>Know the exit route</strong>
              <p>Understand how to leave the building safely.</p>
            </article>
            <article>
              <span className="fs-info-icon group-icon" />
              <strong>Stay together</strong>
              <p>Know your assembly point and stay with your group.</p>
            </article>
          </div>
        </section>
      )}

      {tab === "explore" && (
        <section className="fs-section">
          <div className="fs-heading">
            <span className="fs-kicker">MISSION 02 · KNOW YOUR SCHOOL</span>
            <h2>School Safety Explorer</h2>
            <p>
              Explore the school map. Find the important safety places with your
              teacher.
            </p>
          </div>

          <div className="fs-explorer-layout">
            <div className="fs-map">
              <div className="fs-map-sky" />
              <div className="fs-map-building">
                <div className="fs-map-roof" />
                <div className="fs-map-windows">
                  <i />
                  <i />
                  <i />
                </div>
                <strong>SCHOOL BUILDING</strong>
                <div className="fs-map-door" />
              </div>
              <div className="fs-map-path path-one" />
              <div className="fs-map-path path-two" />
              <div className="fs-map-grass" />
              <div className="fs-map-assembly">
                <span>ASSEMBLY</span>
                <i />
              </div>
              <div className="fs-map-equipment">
                <i />
                <span>SAFETY EQUIPMENT</span>
              </div>
              <div className="fs-map-exit">EXIT</div>
              {safetyLocations.map((location) => (
                <button
                  key={location.id}
                  className={`fs-map-pin ${foundLocations.includes(location.id) ? "found" : ""}`}
                  style={{ left: `${location.x}%`, top: `${location.y}%` }}
                  onClick={() => revealLocation(location)}
                  aria-label={`Find ${location.title}`}
                >
                  {foundLocations.includes(location.id) ? "✓" : "+"}
                </button>
              ))}
              <span className="fs-map-hint">
                EXPLORE THE MAP · TAP THE MARKERS
              </span>
            </div>

            <div className="fs-explorer-panel">
              <span className="fs-kicker">SAFETY CHECKLIST</span>
              <h3>What can you find?</h3>
              <div className="fs-location-progress">
                <span
                  style={{
                    width: `${(foundLocations.length / safetyLocations.length) * 100}%`,
                  }}
                />
              </div>
              <small>{foundLocations.length} of 4 places explored</small>
              {selectedLocation ? (
                <div className="fs-location-detail">
                  <strong>{selectedLocation.title}</strong>
                  <p>{selectedLocation.description}</p>
                </div>
              ) : (
                <div className="fs-location-empty">
                  Choose a marker on the map to discover a safety place.
                </div>
              )}
              <div className="fs-location-list">
                {safetyLocations.map((location) => (
                  <button
                    key={location.id}
                    className={
                      foundLocations.includes(location.id) ? "found" : ""
                    }
                    onClick={() => revealLocation(location)}
                  >
                    <span>
                      {foundLocations.includes(location.id) ? "✓" : "○"}
                    </span>
                    {location.title}
                  </button>
                ))}
              </div>
              {foundLocations.length === safetyLocations.length && (
                <div className="fs-success">
                  Excellent exploring! Now find these real locations with your
                  teacher.
                </div>
              )}
            </div>
          </div>

          <div className="fs-teacher-task">
            <strong>Teacher-guided school activity</strong>
            <p>
              Visit the real locations with your teacher. Find where the fire
              extinguisher is kept and identify your school's designated
              assembly point. Learn the safe exit routes from your classroom.
            </p>
            <small>
              The illustrated map is only a sample. Your school's actual safety
              plan may be different.
            </small>
          </div>
        </section>
      )}

      {tab === "drill" && (
        <section className="fs-section">
          <div className="fs-heading">
            <span className="fs-kicker">MISSION 03 · LET US PRACTISE</span>
            <h2>Six Steps of a Safe Fire Drill</h2>
            <p>
              Follow the six steps in order. The guide moves forward
              automatically when the timer ends.
            </p>
          </div>

          <div className="fs-drill-warning">
            <strong>Learning simulation only</strong>
            <p>
              This timer is for learning the sequence, not for timing a real
              evacuation. In an actual emergency, leave immediately as directed
              by your teacher. Never wait for a timer.
            </p>
          </div>

          {!drillComplete ? (
            <div className="fs-drill-card">
              <div className="fs-drill-top">
                <span>STEP {drillIndex + 1} OF 6</span>
                <div className="fs-step-track">
                  {drillSteps.map((step, index) => (
                    <i
                      key={step.number}
                      className={
                        index < drillIndex
                          ? "done"
                          : index === drillIndex
                            ? "current"
                            : ""
                      }
                    />
                  ))}
                </div>
                <span className="fs-drill-timer">
                  {drillRunning
                    ? `${String(drillRemaining).padStart(2, "0")}s`
                    : "PAUSED"}
                </span>
              </div>

              <div className={`fs-drill-visual ${currentDrill.visual}`}>
                <div className="fs-visual-room">
                  <div className="fs-visual-window">
                    <i />
                  </div>
                  <div className="fs-visual-door">
                    <span>EXIT</span>
                  </div>
                  <div className="fs-visual-person">
                    <i />
                    <b />
                  </div>
                  <div className="fs-visual-floor" />
                  {currentDrill.visual === "smoke" && (
                    <div className="fs-smoke-clouds">
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                  )}
                  {currentDrill.visual === "assembly" && (
                    <div className="fs-visual-flag">ASSEMBLY POINT</div>
                  )}
                  {currentDrill.visual === "teacher" && (
                    <div className="fs-visual-teacher">
                      <i />
                      <b />
                    </div>
                  )}
                  {currentDrill.visual === "help" && (
                    <div className="fs-visual-helper">
                      <i />
                      <b />
                    </div>
                  )}
                  {currentDrill.visual === "hide" && (
                    <div className="fs-visual-closet" />
                  )}
                </div>
              </div>

              <div className="fs-drill-copy">
                <span className="fs-kicker">STEP {currentDrill.number}</span>
                <h3>{currentDrill.title}</h3>
                <p>{currentDrill.detail}</p>
                <div className="fs-drill-reminder">
                  <strong>Remember:</strong> {currentDrill.reminder}
                </div>
              </div>

              <div className="fs-timer-line">
                <span
                  style={{
                    width: `${drillRunning ? (drillRemaining / currentDrill.duration) * 100 : 0}%`,
                  }}
                />
              </div>
              <div className="fs-drill-controls">
                {!drillRunning ? (
                  <button
                    className="fs-primary"
                    onClick={
                      drillComplete
                        ? startDrill
                        : drillElapsed > 0 || drillIndex > 0
                          ? resumeDrill
                          : startDrill
                    }
                  >
                    {drillElapsed > 0 || drillIndex > 0
                      ? "▶ Resume drill"
                      : "▶ Start guided drill"}
                  </button>
                ) : (
                  <button className="fs-secondary" onClick={pauseDrill}>
                    Ⅱ Pause
                  </button>
                )}
                <button className="fs-secondary" onClick={restartDrill}>
                  ↺ Restart
                </button>
                {drillRunning && (
                  <button className="fs-next" onClick={nextDrillStep}>
                    Next step →
                  </button>
                )}
              </div>
              <p className="fs-timer-note">
                {drillRunning
                  ? "The next step will appear automatically when the timer reaches zero."
                  : "Start the guided sequence when you are ready."}
              </p>
            </div>
          ) : (
            <div className="fs-drill-complete">
              <div className="fs-complete-seal">✓</div>
              <span className="fs-kicker">ALL SIX STEPS EXPLORED</span>
              <h3>You completed the fire-drill learning sequence!</h3>
              <p>
                Remember: real fire drills must always be practised with your
                teacher and according to your school's safety plan.
              </p>
              <button className="fs-primary" onClick={restartDrill}>
                Practise again ↺
              </button>
            </div>
          )}

          <div className="fs-six-step-strip">
            {drillSteps.map((step, index) => (
              <button
                key={step.number}
                className={
                  index === drillIndex
                    ? "active"
                    : index < drillIndex || drillComplete
                      ? "done"
                      : ""
                }
                onClick={() => {
                  setDrillIndex(index);
                  setDrillRunning(false);
                  setDrillComplete(false);
                }}
              >
                <span>{step.number}</span>
                <strong>{step.title}</strong>
              </button>
            ))}
          </div>
        </section>
      )}

      {tab === "situations" && (
        <section className="fs-section">
          <div className="fs-heading">
            <span className="fs-kicker">GAME 01 · WHAT WOULD YOU DO?</span>
            <h2>Safety Decision Challenge</h2>
            <p>
              Choose the safest action in each situation. The next situation
              appears automatically.
            </p>
          </div>

          {!situationsDone ? (
            <div className="fs-game-card">
              <div className="fs-game-top">
                <span>
                  SITUATION {situationIndex + 1} / {situations.length}
                </span>
                <div>
                  {situations.map((item, index) => (
                    <i
                      key={item.question}
                      className={
                        index < situationIndex
                          ? "done"
                          : index === situationIndex
                            ? "current"
                            : ""
                      }
                    />
                  ))}
                </div>
              </div>
              <div className="fs-game-scene">
                <div className="fs-game-door" />
                <div className="fs-game-person">
                  <i />
                  <b />
                </div>
                <div className="fs-game-route">
                  <i />
                  <i />
                  <i />
                </div>
                <span>THINK · CHOOSE · STAY SAFE</span>
              </div>
              <h3>{currentSituation.question}</h3>
              <div className="fs-game-options">
                {currentSituation.options.map((option, index) => (
                  <button
                    key={option}
                    disabled={situationChoice !== null}
                    className={
                      situationChoice === index
                        ? index === currentSituation.answer
                          ? "correct"
                          : "wrong"
                        : ""
                    }
                    onClick={() => answerSituation(index)}
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    {option}
                  </button>
                ))}
              </div>
              {situationChoice !== null && (
                <div
                  className={`fs-game-feedback ${situationChoice === currentSituation.answer ? "correct" : "wrong"}`}
                >
                  <strong>
                    {situationChoice === currentSituation.answer
                      ? "Good decision!"
                      : "Let's remember the safe action."}
                  </strong>
                  <p>{currentSituation.explanation}</p>
                  <small>Moving to the next situation automatically…</small>
                </div>
              )}
            </div>
          ) : (
            <div className="fs-drill-complete">
              <div className="fs-complete-seal">★</div>
              <span className="fs-kicker">SAFETY DECISION CHALLENGE</span>
              <h3>Challenge completed!</h3>
              <strong className="fs-score">
                {situationScore} / {situations.length}
              </strong>
              <p>You practised making safe choices during an emergency.</p>
              <button className="fs-primary" onClick={restartSituations}>
                Play again ↺
              </button>
            </div>
          )}
        </section>
      )}

      {tab === "cards" && (
        <section className="fs-section">
          <div className="fs-heading">
            <span className="fs-kicker">MISSION 05 · REMEMBER THE RULES</span>
            <h2>Fire Safety Memory Cards</h2>
            <p>
              Explore each card. Important safety reminders appear one by one.
            </p>
          </div>

          <div className="fs-memory-card">
            <div className={`fs-memory-art card-${cardIndex}`}>
              <div className="fs-memory-building">
                <i />
                <b />
              </div>
              <div className="fs-memory-route">
                <i />
                <i />
                <i />
              </div>
              <div className="fs-memory-symbol">
                {["EXIT", "LOW", "NO", "HELP", "GROUP", "TELL"][cardIndex]}
              </div>
            </div>
            <div className="fs-memory-copy">
              <span className="fs-kicker">REMINDER {cardIndex + 1} OF 6</span>
              <h3>{drillSteps[cardIndex].title}</h3>
              <p>
                {cardRevealed
                  ? drillSteps[cardIndex].detail
                  : "Think about this safety reminder. Reveal the explanation to learn more."}
              </p>
              <button
                className="fs-primary"
                onClick={() => setCardRevealed((value) => !value)}
              >
                {cardRevealed ? "Hide explanation" : "Reveal explanation"}
              </button>
              <div className="fs-memory-controls">
                <button
                  className="fs-secondary"
                  onClick={() => {
                    setCardIndex((value) => (value + 5) % 6);
                    setCardRevealed(false);
                  }}
                >
                  ← Previous
                </button>
                <span>{cardIndex + 1} / 6</span>
                <button
                  className="fs-next"
                  onClick={() => {
                    setCardIndex((value) => (value + 1) % 6);
                    setCardRevealed(false);
                  }}
                >
                  Next card →
                </button>
              </div>
            </div>
          </div>

          <div className="fs-memory-tip">
            <strong>Important</strong>
            <p>
              Never hide in closets or bathrooms. Never return to the building
              after reaching outside. Tell a teacher if anyone is missing or
              injured.
            </p>
          </div>
        </section>
      )}

      {tab === "final" && (
        <section className="fs-section">
          <div className="fs-heading">
            <span className="fs-kicker">FINAL MISSION</span>
            <h2>Fire Safety Champion</h2>
            <p>
              Complete the final five situations and earn your safety badge.
            </p>
          </div>

          {!finalDone ? (
            <div className="fs-game-card">
              <div className="fs-game-top">
                <span>
                  FINAL QUESTION {finalIndex + 1} / {situations.length}
                </span>
                <div>
                  {situations.map((item, index) => (
                    <i
                      key={item.question}
                      className={
                        index < finalIndex
                          ? "done"
                          : index === finalIndex
                            ? "current"
                            : ""
                      }
                    />
                  ))}
                </div>
              </div>
              <div className="fs-final-symbol">SAFETY FIRST</div>
              <h3>{currentFinal.question}</h3>
              <div className="fs-game-options">
                {currentFinal.options.map((option, index) => (
                  <button
                    key={option}
                    disabled={finalChoice !== null}
                    className={
                      finalChoice === index
                        ? index === currentFinal.answer
                          ? "correct"
                          : "wrong"
                        : ""
                    }
                    onClick={() => answerFinal(index)}
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    {option}
                  </button>
                ))}
              </div>
              {finalChoice !== null && (
                <div className="fs-game-feedback correct">
                  <strong>
                    {finalChoice === currentFinal.answer
                      ? "Excellent!"
                      : "Let's learn the safe action."}
                  </strong>
                  <p>{currentFinal.explanation}</p>
                  <small>Next question loading automatically…</small>
                </div>
              )}
            </div>
          ) : (
            <div className="fs-drill-complete">
              <div className="fs-complete-seal">★</div>
              <span className="fs-kicker">FIRE SAFETY CHAMPION</span>
              <h3>Well done, Safety Explorer!</h3>
              <strong className="fs-score">
                {finalScore} / {situations.length}
              </strong>
              <p>
                You explored the school, learned the six drill steps and
                practised safe decisions.
              </p>
              <button className="fs-primary" onClick={restartFinal}>
                Try again ↺
              </button>
            </div>
          )}

          <div className="fs-final-reminder">
            <strong>Keep these three things in mind</strong>
            <div>
              <span>Know your exit route.</span>
              <span>Know your assembly point.</span>
              <span>Listen to teachers and stay with your group.</span>
            </div>
          </div>
        </section>
      )}

      <footer className="fs-footer">
        <div className="fs-footer-mark">✓</div>
        <div>
          <strong>Stay calm. Follow the safe route. Stay together.</strong>
          <p>Prepared students know how to respond safely.</p>
        </div>
        <button
          onClick={() => {
            setTab("intro");
            setIntroStage(0);
            setIntroAuto(true);
          }}
        >
          Replay mission ↺
        </button>
      </footer>
    </div>
  );
}

export default FireSafety;
