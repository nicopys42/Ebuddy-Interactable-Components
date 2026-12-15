
import React, { useEffect, useState } from "react";
import "./TrafficSigns.css";

const roadRules = [
  {
    id: "crossing",
    title: "Use a pedestrian crossing",
    description: "Cross the road at a pedestrian crossing and look carefully before crossing.",
    safe: true,
    symbol: "crossing",
  },
  {
    id: "signal",
    title: "Follow traffic signals",
    description: "Wait for the correct signal before crossing. Never rush across the road.",
    safe: true,
    symbol: "signal",
  },
  {
    id: "helmet",
    title: "Wear a helmet",
    description: "Wear a properly fitted helmet when riding a two-wheeler.",
    safe: true,
    symbol: "helmet",
  },
  {
    id: "rush",
    title: "Run between moving vehicles",
    description: "Running between vehicles is dangerous. Wait in a safe place.",
    safe: false,
    symbol: "rush",
  },
  {
    id: "phone",
    title: "Look at a phone while crossing",
    description: "Put the phone away and pay attention to the road.",
    safe: false,
    symbol: "phone",
  },
  {
    id: "seatbelt",
    title: "Wear a seat belt",
    description: "Always wear a seat belt when travelling in a car.",
    safe: true,
    symbol: "seatbelt",
  },
];

const gateProblems = [
  {
    id: "speed",
    title: "Fast-moving vehicles",
    detail: "Vehicles moving too fast near the school gate can put children at risk.",
    x: 72,
    y: 46,
  },
  {
    id: "crossing",
    title: "No clear pedestrian crossing",
    detail: "A clearly marked crossing helps pedestrians cross more safely.",
    x: 47,
    y: 68,
  },
  {
    id: "parking",
    title: "Vehicles blocking the entrance",
    detail: "Vehicles should not block the school entrance or the path used by children.",
    x: 23,
    y: 46,
  },
  {
    id: "crowd",
    title: "Crowding near the gate",
    detail: "Students and parents should wait in an orderly way and avoid crowding the road.",
    x: 53,
    y: 30,
  },
];

const signOptions = [
  { id: "slow", label: "SLOW DOWN", audience: "Drivers", shape: "triangle", color: "amber" },
  { id: "school", label: "SCHOOL AHEAD", audience: "Drivers", shape: "pentagon", color: "amber" },
  { id: "crossing", label: "PEDESTRIAN CROSSING", audience: "Drivers and students", shape: "square", color: "blue" },
  { id: "no-horn", label: "NO HONKING", audience: "Drivers", shape: "circle", color: "red" },
  { id: "queue", label: "PLEASE WAIT IN LINE", audience: "Students and parents", shape: "square", color: "green" },
  { id: "gate", label: "KEEP GATE CLEAR", audience: "Parents and drivers", shape: "square", color: "blue" },
];

const finalQuestions = [
  {
    q: "You reach a road with a pedestrian crossing. What should you do?",
    options: ["Use the crossing after checking traffic", "Run across quickly", "Play on the road"],
    answer: 0,
    why: "Use the pedestrian crossing and check that it is safe before crossing.",
  },
  {
    q: "A vehicle is moving too fast near the school gate. What would help?",
    options: ["A sign asking drivers to slow down", "Children standing in the road", "Blocking the road with bags"],
    answer: 0,
    why: "A clear signboard can remind drivers to slow down near the school.",
  },
  {
    q: "What should you do when you notice a traffic problem near school?",
    options: ["Ignore it", "Tell a teacher or responsible adult", "Try to stop vehicles yourself"],
    answer: 1,
    why: "Tell a teacher or responsible adult. Never step into traffic to solve a problem.",
  },
];

function TrafficSignal({ light }) {
  return (
    <div className="ts-signal">
      <div className={`ts-lamp red ${light === "red" ? "on" : ""}`} />
      <div className={`ts-lamp yellow ${light === "yellow" ? "on" : ""}`} />
      <div className={`ts-lamp green ${light === "green" ? "on" : ""}`} />
    </div>
  );
}

function RoadMarkings() {
  return (
    <>
      <div className="ts-road" />
      <div className="ts-road-line" />
      <div className="ts-zebra">
        {Array.from({ length: 7 }).map((_, i) => <i key={i} />)}
      </div>
    </>
  );
}

function TrafficSigns() {
  const [tab, setTab] = useState("intro");
  const [storyStage, setStoryStage] = useState(0);
  const [storyAuto, setStoryAuto] = useState(true);

  const [signal, setSignal] = useState("red");
  const [crossingChoice, setCrossingChoice] = useState(null);
  const [crossingFeedback, setCrossingFeedback] = useState("");
  const [crossingScore, setCrossingScore] = useState(0);

  const [ruleIndex, setRuleIndex] = useState(0);
  const [ruleChoice, setRuleChoice] = useState(null);
  const [ruleScore, setRuleScore] = useState(0);
  const [ruleDone, setRuleDone] = useState(false);

  const [foundProblems, setFoundProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);

  const [signAudience, setSignAudience] = useState("Drivers");
  const [selectedSign, setSelectedSign] = useState(signOptions[0]);
  const [customMessage, setCustomMessage] = useState("");
  const [signSaved, setSignSaved] = useState(false);

  const [finalIndex, setFinalIndex] = useState(0);
  const [finalChoice, setFinalChoice] = useState(null);
  const [finalScore, setFinalScore] = useState(0);
  const [finalDone, setFinalDone] = useState(false);

  // Automatically advance the opening story.
  useEffect(() => {
    if (tab !== "intro" || !storyAuto) return undefined;
    const timer = window.setInterval(() => {
      setStoryStage((current) => {
        if (current >= 2) {
          setStoryAuto(false);
          return current;
        }
        return current + 1;
      });
    }, 5500);
    return () => window.clearInterval(timer);
  }, [tab, storyAuto]);

  // Traffic lights change automatically.
  useEffect(() => {
    if (tab !== "signal") return undefined;
    const sequence = ["red", "green", "yellow"];
    const timer = window.setInterval(() => {
      setSignal((current) => sequence[(sequence.indexOf(current) + 1) % sequence.length]);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [tab]);

  // Automatically continue the rules game after feedback.
  useEffect(() => {
    if (ruleChoice === null || ruleDone) return undefined;
    const timer = window.setTimeout(() => {
      if (ruleIndex === roadRules.length - 1) {
        setRuleDone(true);
      } else {
        setRuleIndex((current) => current + 1);
        setRuleChoice(null);
      }
    }, 2300);
    return () => window.clearTimeout(timer);
  }, [ruleChoice, ruleDone, ruleIndex]);

  // Automatically continue the final challenge.
  useEffect(() => {
    if (finalChoice === null || finalDone) return undefined;
    const timer = window.setTimeout(() => {
      if (finalIndex === finalQuestions.length - 1) {
        setFinalDone(true);
      } else {
        setFinalIndex((current) => current + 1);
        setFinalChoice(null);
      }
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [finalChoice, finalDone, finalIndex]);

  function answerCrossing(choice) {
    if (crossingChoice !== null) return;
    setCrossingChoice(choice);
    if (choice === "wait" && signal === "red") {
      setCrossingFeedback("Correct! Wait while the signal is red. Always check that the road is safe before crossing.");
      setCrossingScore((score) => score + 1);
    } else if (choice === "cross" && signal === "green") {
      setCrossingFeedback("Good thinking! The pedestrian signal allows you to cross. Still look both ways and cross carefully.");
      setCrossingScore((score) => score + 1);
    } else {
      setCrossingFeedback("Not quite! Watch the signal and wait for the safe time to cross. Never rush.");
    }
  }

  function answerRule(choice) {
    if (ruleChoice !== null) return;
    setRuleChoice(choice);
    if (choice === roadRules[ruleIndex].safe) {
      setRuleScore((score) => score + 1);
    }
  }

  function restartRules() {
    setRuleIndex(0);
    setRuleChoice(null);
    setRuleScore(0);
    setRuleDone(false);
  }

  function toggleProblem(problem) {
    setSelectedProblem(problem);
    setFoundProblems((current) =>
      current.includes(problem.id)
        ? current
        : [...current, problem.id]
    );
  }

  function chooseSign(sign) {
    setSelectedSign(sign);
    setCustomMessage("");
    setSignSaved(false);
  }

  function answerFinal(choice) {
    if (finalChoice !== null) return;
    setFinalChoice(choice);
    if (choice === finalQuestions[finalIndex].answer) {
      setFinalScore((score) => score + 1);
    }
  }

  function restartFinal() {
    setFinalIndex(0);
    setFinalChoice(null);
    setFinalScore(0);
    setFinalDone(false);
  }

  const story = [
    {
      title: "Roads are shared spaces",
      text: "People walk, cycle, travel in cars and ride buses on roads. Everyone must follow traffic rules so that people can travel safely.",
      label: "EVERYONE SHARES THE ROAD",
    },
    {
      title: "Rules help prevent accidents",
      text: "Many road accidents happen because people do not follow traffic rules correctly. Knowing the rules and following them is important.",
      label: "RULES HELP KEEP US SAFE",
    },
    {
      title: "Our school gate needs care",
      text: "Children, parents and vehicles meet near the school gate. Clear signs and careful behaviour can help make this area safer.",
      label: "LET'S MAKE OUR SCHOOL GATE SAFER",
    },
  ];

  return (
    <div className="ts">
      <header className="ts-hero">
        <div className="ts-hero-copy">
          <span className="ts-eyebrow">CHAPTER 4 · TOPIC 6</span>
          <h1>Traffic<br />Signs</h1>
          <h2>Be Alert. Be Safe. Be Road Smart.</h2>
          <p>
            Welcome, Road Safety Officer! Explore traffic signals,
            discover safe road habits and design a signboard for your school.
          </p>
          <button className="ts-primary" onClick={() => setTab("intro")}>
            Start safety mission <span>→</span>
          </button>
          <div className="ts-hero-stats">
            <span><i /> Learn the rules</span>
            <span><i /> Inspect the gate</span>
            <span><i /> Design a sign</span>
          </div>
        </div>

        <div className="ts-hero-scene" aria-hidden="true">
          <div className="ts-sky-sun" />
          <div className="ts-city city-one" />
          <div className="ts-city city-two" />
          <div className="ts-school">
            <div className="ts-school-roof" />
            <div className="ts-school-body">
              <div className="ts-school-window" />
              <div className="ts-school-window" />
              <div className="ts-school-door" />
            </div>
            <span>SCHOOL</span>
          </div>
          <div className="ts-hero-road">
            <i /><i /><i />
          </div>
          <div className="ts-hero-zebra"><i /><i /><i /><i /></div>
          <TrafficSignal light="red" />
          <div className="ts-hero-car"><i /><b /><span /></div>
          <div className="ts-hero-person"><i /><b /></div>
        </div>
      </header>

      <nav className="ts-tabs">
        <button className={tab === "intro" ? "active" : ""} onClick={() => setTab("intro")}><span>01</span> Safety Story</button>
        <button className={tab === "signal" ? "active" : ""} onClick={() => { setTab("signal"); setCrossingChoice(null); setCrossingFeedback(""); }}><span>02</span> Signal Simulator</button>
        <button className={tab === "rules" ? "active" : ""} onClick={() => setTab("rules")}><span>03</span> Road Rules Game</button>
        <button className={tab === "gate" ? "active" : ""} onClick={() => setTab("gate")}><span>04</span> School Gate Mission</button>
        <button className={tab === "design" ? "active" : ""} onClick={() => setTab("design")}><span>05</span> Signboard Studio</button>
        <button className={tab === "challenge" ? "active" : ""} onClick={() => setTab("challenge")}><span>06</span> Final Challenge</button>
      </nav>

      {tab === "intro" && (
        <section className="ts-section">
          <div className="ts-heading">
            <span className="ts-kicker">YOUR FIRST MISSION</span>
            <h2>Why do traffic rules matter?</h2>
            <p>Watch the road scene and learn why everyone must follow traffic rules.</p>
          </div>

          <div className="ts-story-card">
            <div className="ts-story-visual">
              <div className="ts-story-sun" />
              <div className="ts-story-school">
                <div /><i /><b />
              </div>
              <div className="ts-story-road">
                <span /><span /><span />
              </div>
              <div className="ts-story-crossing"><i /><i /><i /><i /><i /></div>
              <div className={`ts-story-car ${storyStage === 1 ? "moving" : ""}`} />
              <div className={`ts-story-child ${storyStage === 2 ? "walking" : ""}`}><i /><b /></div>
              <div className="ts-story-cloud" />
              <span className="ts-story-label">{story[storyStage].label}</span>
            </div>
            <div className="ts-story-content">
              <div className="ts-progress-dots">
                {story.map((item, index) => (
                  <button
                    key={item.title}
                    className={index === storyStage ? "current" : index < storyStage ? "done" : ""}
                    onClick={() => { setStoryStage(index); setStoryAuto(false); }}
                    aria-label={`Story scene ${index + 1}`}
                  />
                ))}
              </div>
              <span className="ts-kicker">SCENE {storyStage + 1} OF 3</span>
              <h3>{story[storyStage].title}</h3>
              <p>{story[storyStage].text}</p>
              <div className="ts-story-tip">
                <strong>Remember</strong>
                <span>Traffic rules are important for drivers, passengers and people walking.</span>
              </div>
              <div className="ts-story-actions">
                <button className="ts-secondary" onClick={() => { setStoryStage(0); setStoryAuto(true); }}>Replay ↺</button>
                <button className="ts-primary" onClick={() => setStoryAuto((value) => !value)}>{storyAuto ? "Ⅱ Pause" : "▶ Continue"}</button>
                <button className="ts-next" onClick={() => { setStoryStage((value) => (value + 1) % 3); setStoryAuto(false); }}>Next →</button>
              </div>
              <small>{storyAuto ? "The story continues automatically." : "You can move through the scenes at your own pace."}</small>
            </div>
          </div>

          <div className="ts-rule-cards">
            <article><span className="rule-icon crossing-icon" /><strong>Be careful</strong><p>Pay attention when you are near a road.</p></article>
            <article><span className="rule-icon signal-icon" /><strong>Follow signals</strong><p>Obey traffic signals and road signs.</p></article>
            <article><span className="rule-icon people-icon" /><strong>Think of others</strong><p>Road safety protects everyone.</p></article>
          </div>
        </section>
      )}

      {tab === "signal" && (
        <section className="ts-section">
          <div className="ts-heading">
            <span className="ts-kicker">INTERACTIVE SIGNAL LAB</span>
            <h2>When is it safe to cross?</h2>
            <p>Watch the traffic signal change automatically. Choose what you should do.</p>
          </div>

          <div className="ts-signal-scene">
            <div className="ts-signal-sky" />
            <div className="ts-signal-building"><i /><b /></div>
            <div className="ts-signal-pole"><TrafficSignal light={signal} /></div>
            <div className="ts-signal-road">
              <div className="ts-moving-car"><i /><b /></div>
              <div className="ts-signal-zebra">{Array.from({ length: 6 }).map((_, i) => <i key={i} />)}</div>
              <div className="ts-waiting-child"><i /><b /></div>
            </div>
            <div className={`ts-signal-status ${signal}`}>
              {signal === "red" ? "STOP AND WAIT" : signal === "yellow" ? "GET READY — WAIT" : "PEDESTRIAN CROSSING TIME"}
            </div>
          </div>

          <div className="ts-signal-controls">
            <div className="ts-signal-explanation">
              <span className="ts-kicker">LOOK AT THE SIGNAL</span>
              <h3>{signal === "red" ? "Red means STOP" : signal === "yellow" ? "Yellow means WAIT AND BE ALERT" : "Green means GO WHEN SAFE"}</h3>
              <p>
                {signal === "red"
                  ? "Stay at the safe waiting place. Do not step onto the road."
                  : signal === "yellow"
                    ? "Wait. The signal is changing. Do not rush."
                    : "Use the pedestrian crossing when it is safe. Look both ways and stay alert."}
              </p>
            </div>
            <div className="ts-signal-choices">
              <button disabled={crossingChoice !== null} onClick={() => answerCrossing("wait")}>Wait safely</button>
              <button disabled={crossingChoice !== null} onClick={() => answerCrossing("cross")}>Cross carefully</button>
            </div>
          </div>

          {crossingFeedback && (
            <div className="ts-feedback">
              <strong>{crossingFeedback}</strong>
              <button onClick={() => { setCrossingChoice(null); setCrossingFeedback(""); }}>Try again</button>
            </div>
          )}

          <div className="ts-signal-note">
            <strong>Safety reminder</strong>
            <p>This is a learning simulation. Always follow the actual pedestrian signals, local road rules and instructions from a responsible adult.</p>
          </div>
        </section>
      )}

      {tab === "rules" && (
        <section className="ts-section">
          <div className="ts-heading">
            <span className="ts-kicker">GAME 01 · SAFE OR UNSAFE?</span>
            <h2>Road Rules Detective</h2>
            <p>Look at each situation. Decide whether the action is safe or unsafe.</p>
          </div>

          {!ruleDone ? (
            <div className="ts-rule-game">
              <div className="ts-game-top">
                <span>SITUATION {ruleIndex + 1} / {roadRules.length}</span>
                <div>{roadRules.map((item, index) => <i key={item.id} className={index < ruleIndex ? "done" : index === ruleIndex ? "current" : ""} />)}</div>
              </div>
              <div className="ts-rule-illustration">
                <div className={`ts-rule-art ${roadRules[ruleIndex].symbol}`}>
                  <div className="ts-art-road" />
                  <div className="ts-art-person"><i /><b /></div>
                  {roadRules[ruleIndex].symbol === "crossing" && <div className="ts-art-zebra"><i /><i /><i /><i /></div>}
                  {roadRules[ruleIndex].symbol === "signal" && <TrafficSignal light="red" />}
                  {roadRules[ruleIndex].symbol === "helmet" && <div className="ts-art-helmet" />}
                  {roadRules[ruleIndex].symbol === "rush" && <div className="ts-art-car" />}
                  {roadRules[ruleIndex].symbol === "phone" && <div className="ts-art-phone" />}
                  {roadRules[ruleIndex].symbol === "seatbelt" && <div className="ts-art-belt" />}
                </div>
              </div>
              <h3>{roadRules[ruleIndex].title}</h3>
              <p className="ts-rule-description">{roadRules[ruleIndex].description}</p>
              <div className="ts-safe-buttons">
                <button disabled={ruleChoice !== null} onClick={() => answerRule(true)} className={ruleChoice === true ? (roadRules[ruleIndex].safe ? "correct" : "wrong") : ""}>✓ Safe</button>
                <button disabled={ruleChoice !== null} onClick={() => answerRule(false)} className={ruleChoice === false ? (!roadRules[ruleIndex].safe ? "correct" : "wrong") : ""}>✕ Unsafe</button>
              </div>
              {ruleChoice !== null && (
                <div className={`ts-rule-feedback ${ruleChoice === roadRules[ruleIndex].safe ? "correct" : "wrong"}`}>
                  <strong>{ruleChoice === roadRules[ruleIndex].safe ? "Correct observation!" : "Let's learn from this."}</strong>
                  <p>{roadRules[ruleIndex].description}</p>
                  <small>Moving to the next situation automatically…</small>
                </div>
              )}
            </div>
          ) : (
            <div className="ts-complete-card">
              <div className="ts-medal">★</div>
              <span className="ts-kicker">ROAD RULES DETECTIVE</span>
              <h3>Mission completed!</h3>
              <strong>{ruleScore} / {roadRules.length}</strong>
              <p>You learned to identify safe and unsafe road actions.</p>
              <button className="ts-primary" onClick={restartRules}>Play again ↺</button>
            </div>
          )}
        </section>
      )}

      {tab === "gate" && (
        <section className="ts-section">
          <div className="ts-heading">
            <span className="ts-kicker">FIELD MISSION · SCHOOL GATE</span>
            <h2>Inspect the school gate</h2>
            <p>Look at this school entrance. Find the things that could make the area unsafe.</p>
          </div>

          <div className="ts-gate-layout">
            <div className="ts-gate-scene">
              <div className="ts-gate-sky" />
              <div className="ts-gate-school">
                <div className="ts-gate-roof" />
                <div className="ts-gate-building"><i /><b /><span /></div>
                <strong>OUR SCHOOL</strong>
              </div>
              <div className="ts-gate-road">
                <div className="ts-gate-lane" />
                <div className="ts-gate-car car-a" />
                <div className="ts-gate-car car-b" />
                <div className="ts-gate-crossing"><i /><i /><i /><i /><i /></div>
              </div>
              <div className="ts-gate-fence" />
              <div className="ts-gate-children"><i /><i /><i /></div>
              {gateProblems.map((problem) => (
                <button
                  key={problem.id}
                  className={`ts-hotspot ${foundProblems.includes(problem.id) ? "found" : ""}`}
                  style={{ left: `${problem.x}%`, top: `${problem.y}%` }}
                  onClick={() => toggleProblem(problem)}
                  aria-label={`Inspect ${problem.title}`}
                >
                  {foundProblems.includes(problem.id) ? "✓" : "!"}
                </button>
              ))}
              <span className="ts-gate-label">TAP THE WARNING MARKERS</span>
            </div>

            <div className="ts-gate-panel">
              <span className="ts-kicker">YOUR INSPECTION</span>
              <h3>What do you notice?</h3>
              <div className="ts-gate-progress">
                <span style={{ width: `${foundProblems.length / gateProblems.length * 100}%` }} />
              </div>
              <small>{foundProblems.length} of {gateProblems.length} observations found</small>
              {selectedProblem ? (
                <div className="ts-problem-detail">
                  <strong>{selectedProblem.title}</strong>
                  <p>{selectedProblem.detail}</p>
                </div>
              ) : (
                <div className="ts-problem-empty">Choose a flashing marker in the school-gate scene to inspect it.</div>
              )}
              <div className="ts-gate-list">
                {gateProblems.map((problem) => (
                  <button key={problem.id} className={foundProblems.includes(problem.id) ? "found" : ""} onClick={() => toggleProblem(problem)}>
                    <span>{foundProblems.includes(problem.id) ? "✓" : "○"}</span>{problem.title}
                  </button>
                ))}
              </div>
              {foundProblems.length === gateProblems.length && (
                <div className="ts-gate-success">Great inspection! You found all four things that could make the school gate safer.</div>
              )}
            </div>
          </div>

          <div className="ts-field-task">
            <strong>Now observe your real school gate with a teacher.</strong>
            <p>Notice what happens during arrival and departure. Look for pedestrian crossings, vehicles moving too fast, blocked entrances and crowded areas. Share your observations with your teacher.</p>
          </div>
        </section>
      )}

      {tab === "design" && (
        <section className="ts-section">
          <div className="ts-heading">
            <span className="ts-kicker">TEAM ACTIVITY · DESIGN A SIGNBOARD</span>
            <h2>Welcome to Signboard Studio</h2>
            <p>Create a clear message that can help drivers, parents or students near your school gate.</p>
          </div>

          <div className="ts-design-layout">
            <div className="ts-design-controls">
              <span className="ts-kicker">STEP 1 · CHOOSE YOUR AUDIENCE</span>
              <div className="ts-audience-options">
                {["Drivers", "Parents", "Students", "Drivers and students"].map((audience) => (
                  <button key={audience} className={signAudience === audience ? "active" : ""} onClick={() => { setSignAudience(audience); setSignSaved(false); }}>
                    {audience}
                  </button>
                ))}
              </div>

              <span className="ts-kicker">STEP 2 · CHOOSE A SIGN</span>
              <div className="ts-sign-options">
                {signOptions.map((sign) => (
                  <button key={sign.id} className={selectedSign.id === sign.id ? "active" : ""} onClick={() => chooseSign(sign)}>
                    <span className={`ts-mini-sign ${sign.color}`}>{sign.shape === "triangle" ? "!" : sign.shape === "circle" ? "×" : sign.id === "crossing" ? "↔" : sign.id === "school" ? "S" : "!"}</span>
                    <strong>{sign.label}</strong>
                  </button>
                ))}
              </div>

              <span className="ts-kicker">STEP 3 · ADD YOUR OWN MESSAGE (OPTIONAL)</span>
              <input
                className="ts-custom-message"
                value={customMessage}
                onChange={(e) => { setCustomMessage(e.target.value); setSignSaved(false); }}
                placeholder="Example: Keep our school gate safe"
                maxLength={48}
              />
              <button className="ts-primary ts-save-sign" onClick={() => setSignSaved(true)}>Create my signboard →</button>
              {signSaved && <div className="ts-sign-feedback">Your signboard is ready! Share your design with your team and teacher.</div>}
            </div>

            <div className="ts-sign-preview-wrap">
              <span className="ts-kicker">LIVE PREVIEW</span>
              <div className="ts-sign-preview">
                <div className={`ts-large-sign ${selectedSign.color} ${selectedSign.shape}`}>
                  <span className="ts-sign-symbol">
                    {selectedSign.id === "crossing" ? "↔" : selectedSign.id === "no-horn" ? "×" : selectedSign.id === "school" ? "S" : selectedSign.id === "queue" ? "≡" : selectedSign.id === "gate" ? "G" : "!"}
                  </span>
                  <strong>{customMessage.trim() || selectedSign.label}</strong>
                </div>
                <div className="ts-sign-post" />
                <div className="ts-sign-ground" />
              </div>
              <div className="ts-sign-details">
                <span><strong>Audience:</strong> {signAudience}</span>
                <span><strong>Message:</strong> {customMessage.trim() || selectedSign.label}</span>
                <span><strong>Purpose:</strong> {selectedSign.label}</span>
              </div>
              <p className="ts-preview-note">Use simple words, drawings or symbols so everyone can understand your sign quickly.</p>
            </div>
          </div>

          <div className="ts-team-task">
            <strong>Work as a team!</strong>
            <p>Choose a signboard for your school gate. Discuss which message would help drivers, parents or students. Ask your teacher where a sign could be placed safely and appropriately.</p>
          </div>
        </section>
      )}

      {tab === "challenge" && (
        <section className="ts-section">
          <div className="ts-heading">
            <span className="ts-kicker">FINAL MISSION</span>
            <h2>Road Safety Champion</h2>
            <p>Complete three situations to earn your Road Safety Champion badge.</p>
          </div>

          {!finalDone ? (
            <div className="ts-final-card">
              <div className="ts-game-top">
                <span>MISSION {finalIndex + 1} OF {finalQuestions.length}</span>
                <div>{finalQuestions.map((item, index) => <i key={item.q} className={index < finalIndex ? "done" : index === finalIndex ? "current" : ""} />)}</div>
              </div>
              <div className="ts-final-art"><TrafficSignal light="red" /><div className="ts-final-crossing"><i /><i /><i /><i /></div></div>
              <h3>{finalQuestions[finalIndex].q}</h3>
              <div className="ts-final-options">
                {finalQuestions[finalIndex].options.map((option, index) => (
                  <button key={option} disabled={finalChoice !== null} onClick={() => answerFinal(index)} className={finalChoice === index ? (index === finalQuestions[finalIndex].answer ? "correct" : "wrong") : ""}>
                    <span>{String.fromCharCode(65 + index)}</span>{option}
                  </button>
                ))}
              </div>
              {finalChoice !== null && (
                <div className="ts-rule-feedback correct">
                  <strong>{finalChoice === finalQuestions[finalIndex].answer ? "Excellent!" : "Let's remember this safety rule."}</strong>
                  <p>{finalQuestions[finalIndex].why}</p>
                  <small>Next mission loading automatically…</small>
                </div>
              )}
            </div>
          ) : (
            <div className="ts-complete-card">
              <div className="ts-medal">★</div>
              <span className="ts-kicker">ROAD SAFETY CHAMPION</span>
              <h3>Mission completed!</h3>
              <strong>{finalScore} / {finalQuestions.length}</strong>
              <p>You are ready to help make your school surroundings safer by following rules and sharing awareness.</p>
              <button className="ts-primary" onClick={restartFinal}>Play again ↺</button>
            </div>
          )}

          <div className="ts-discussion">
            <strong>One last team discussion</strong>
            <p>Besides making signboards, what else can we do to improve traffic near the school?</p>
            <div>
              <span>Share observations with teachers</span>
              <span>Keep the entrance clear</span>
              <span>Use safe pedestrian crossings</span>
              <span>Remind everyone to follow road rules</span>
            </div>
            <small>These are suggested ideas to discuss with your teacher and school community.</small>
          </div>
        </section>
      )}

      <footer className="ts-footer">
        <div className="ts-footer-mark">+</div>
        <div>
          <strong>Be alert. Follow the rules. Help keep everyone safe.</strong>
          <p>A safer school gate begins with thoughtful actions.</p>
        </div>
        <button onClick={() => { setTab("intro"); setStoryStage(0); setStoryAuto(true); }}>Replay mission ↺</button>
      </footer>
    </div>
  );
}

export default TrafficSigns;
