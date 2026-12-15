
import React, { useEffect, useRef, useState } from "react";
import "./DrippingWater.css";

const lessonStages = [
  {
    title: "Every drop matters",
    description:
      "We use water every day. Water is precious, and we must use it carefully.",
    fact: "Water is a precious treasure.",
    scene: "tap",
  },
  {
    title: "A tiny leak",
    description:
      "Even a small leaking tap can waste a lot of water over time.",
    fact: "A small leak can waste water drop by drop.",
    scene: "leak",
  },
  {
    title: "Let's measure it!",
    description:
      "Collect dripping water in a glass and carefully measure the time it takes to fill.",
    fact: "This is Activity 4 from your textbook.",
    scene: "glass",
  },
  {
    title: "Water adds up",
    description:
      "Use the time for one glass to estimate how many glasses could fill in one whole day.",
    fact: "A little water, repeated over time, becomes a lot!",
    scene: "many",
  },
];

const savingActions = [
  {
    id: "tap",
    title: "Close taps properly",
    detail: "Turn taps off after using them.",
    good: true,
  },
  {
    id: "report",
    title: "Report leaking taps",
    detail: "Tell a teacher or responsible adult about leaks.",
    good: true,
  },
  {
    id: "brush",
    title: "Keep the tap running while brushing",
    detail: "This lets water flow even when it is not needed.",
    good: false,
  },
  {
    id: "repair",
    title: "Get damaged taps repaired",
    detail: "Ask an adult or school staff member to arrange repairs.",
    good: true,
  },
  {
    id: "play",
    title: "Play with running water",
    detail: "Water should not be wasted for fun.",
    good: false,
  },
  {
    id: "reuse",
    title: "Use water carefully",
    detail: "Use only the water you need.",
    good: true,
  },
];

const rainActions = [
  {
    id: "roof",
    title: "Collect rain from rooftops",
    detail: "A roof can guide rainwater towards a collection system.",
    good: true,
  },
  {
    id: "tank",
    title: "Store collected rainwater safely",
    detail: "A suitable storage tank can collect rainwater for later use.",
    good: true,
  },
  {
    id: "waste",
    title: "Let all rainwater go to waste",
    detail: "Rainwater can be collected and used wisely.",
    good: false,
  },
  {
    id: "garden",
    title: "Use collected rainwater for plants",
    detail: "Collected rainwater can be used for suitable activities such as watering plants.",
    good: true,
  },
];

function formatTime(milliseconds) {
  const total = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  const tenths = Math.floor((milliseconds % 1000) / 100);

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths}`;
}

function DrippingWater() {
  const [activeTab, setActiveTab] = useState("journey");
  const [stage, setStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const [dropCount, setDropCount] = useState(0);
  const [glassSeconds, setGlassSeconds] = useState("");
  const [savingSelected, setSavingSelected] = useState([]);
  const [rainSelected, setRainSelected] = useState([]);
  const [showSavingResult, setShowSavingResult] = useState(false);
  const [showRainResult, setShowRainResult] = useState(false);
  const [campaignOpen, setCampaignOpen] = useState(false);
  const [rescueComplete, setRescueComplete] = useState(false);

  const timerStartRef = useRef(null);
  const timerBaseRef = useRef(0);

  // Automatic guided lesson: advances through the story without requiring clicks.
  useEffect(() => {
    if (activeTab !== "journey" || !autoPlay) return undefined;

    const interval = window.setInterval(() => {
      setStage((current) => {
        if (current >= lessonStages.length - 1) {
          setAutoPlay(false);
          return current;
        }
        return current + 1;
      });
    }, 6500);

    return () => window.clearInterval(interval);
  }, [activeTab, autoPlay]);

  // Stopwatch: updates while the student measures the glass.
  useEffect(() => {
    if (!timerRunning) return undefined;

    const interval = window.setInterval(() => {
      if (timerStartRef.current !== null) {
        setElapsed(timerBaseRef.current + Date.now() - timerStartRef.current);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [timerRunning]);

  // Animated drops are counted automatically while the stopwatch runs.
  useEffect(() => {
    if (!timerRunning) return undefined;

    const interval = window.setInterval(() => {
      setDropCount((count) => count + 1);
    }, 1400);

    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const secondsForGlass = Number(glassSeconds);
  const validGlassTime = Number.isFinite(secondsForGlass) && secondsForGlass > 0;
  const glassesPerDay = validGlassTime
    ? Math.floor(86400 / secondsForGlass)
    : null;

  function startTimer() {
    if (timerFinished) {
      setElapsed(0);
      timerBaseRef.current = 0;
      setDropCount(0);
      setTimerFinished(false);
    }
    timerStartRef.current = Date.now();
    setTimerRunning(true);
  }

  function pauseTimer() {
    if (timerStartRef.current !== null) {
      const total = timerBaseRef.current + Date.now() - timerStartRef.current;
      timerBaseRef.current = total;
      setElapsed(total);
    }
    timerStartRef.current = null;
    setTimerRunning(false);
  }

  function resetTimer() {
    timerStartRef.current = null;
    timerBaseRef.current = 0;
    setTimerRunning(false);
    setTimerFinished(false);
    setElapsed(0);
    setDropCount(0);
    setGlassSeconds("");
  }

  function finishMeasurement() {
    if (timerStartRef.current !== null) {
      const total = timerBaseRef.current + Date.now() - timerStartRef.current;
      timerBaseRef.current = total;
      setElapsed(total);
      setGlassSeconds((total / 1000).toFixed(1));
    }
    timerStartRef.current = null;
    setTimerRunning(false);
    setTimerFinished(true);
  }

  function toggleSaving(id) {
    setSavingSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
    setShowSavingResult(false);
  }

  function toggleRain(id) {
    setRainSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
    setShowRainResult(false);
  }

  const savingCorrect = savingActions
    .filter((item) => item.good)
    .every((item) => savingSelected.includes(item.id)) &&
    savingActions
      .filter((item) => !item.good)
      .every((item) => !savingSelected.includes(item.id));

  const rainCorrect = rainActions
    .filter((item) => item.good)
    .every((item) => rainSelected.includes(item.id)) &&
    rainActions
      .filter((item) => !item.good)
      .every((item) => !rainSelected.includes(item.id));

  return (
    <div className="dw">
      <header className="dw-hero">
        <div className="dw-hero-copy">
          <span className="dw-eyebrow">CHAPTER 4 · TOPIC 4</span>
          <h1>Dripping Water</h1>
          <h2>Every Drop Has a Story</h2>
          <p>
            A tiny leak may look harmless. But what happens when one drop
            becomes hundreds? Let's investigate, measure and rescue water!
          </p>
          <button className="dw-start-button" onClick={() => setActiveTab("journey")}>
            Begin the water mission <span>→</span>
          </button>
          <div className="dw-hero-meta">
            <span><i className="dw-meta-dot" /> Guided lesson</span>
            <span><i className="dw-meta-dot blue" /> Stopwatch lab</span>
            <span><i className="dw-meta-dot yellow" /> Rescue games</span>
          </div>
        </div>

        <div className="dw-hero-art" aria-hidden="true">
          <div className="dw-hero-sun" />
          <div className="dw-hero-cloud cloud-a" />
          <div className="dw-hero-cloud cloud-b" />
          <div className="dw-hero-pipe">
            <div className="dw-pipe-top" />
            <div className="dw-pipe-neck" />
            <div className="dw-pipe-mouth" />
            <div className="dw-hero-drop" />
            <div className="dw-hero-splash"><i /><i /><i /></div>
          </div>
          <div className="dw-hero-glass">
            <div className="dw-hero-glass-water" />
            <div className="dw-glass-shine" />
          </div>
          <div className="dw-hero-ground" />
          <div className="dw-hero-ripple ripple-a" />
          <div className="dw-hero-ripple ripple-b" />
        </div>
      </header>

      <nav className="dw-tabs">
        <button className={activeTab === "journey" ? "active" : ""} onClick={() => setActiveTab("journey")}>
          <span>01</span> Water Journey
        </button>
        <button className={activeTab === "lab" ? "active" : ""} onClick={() => setActiveTab("lab")}>
          <span>02</span> Stopwatch Lab
        </button>
        <button className={activeTab === "rescue" ? "active" : ""} onClick={() => setActiveTab("rescue")}>
          <span>03</span> Water Rescue
        </button>
        <button className={activeTab === "rain" ? "active" : ""} onClick={() => setActiveTab("rain")}>
          <span>04</span> Rainwater Mission
        </button>
      </nav>

      {activeTab === "journey" && (
        <section className="dw-journey">
          <div className="dw-section-heading">
            <span className="dw-kicker">A LITTLE DROP, A BIG DIFFERENCE</span>
            <h2>Follow the journey of a leak</h2>
            <p>
              Watch the story unfold. The lesson moves forward automatically.
              You can pause or replay it anytime.
            </p>
          </div>

          <div className="dw-story-card">
            <div className="dw-story-visual">
              <div className="dw-story-light" />
              <div className="dw-story-pipe">
                <div className="dw-story-handle" />
                <div className="dw-story-faucet" />
                <div className="dw-story-nozzle" />
                <div className={`dw-story-water ${lessonStages[stage].scene}`}>
                  <i /><i /><i /><i />
                </div>
                <div className="dw-story-bowl">
                  <div className={`dw-story-bowl-water ${stage >= 2 ? "visible" : ""}`} />
                </div>
                <div className="dw-story-surface" />
              </div>
              <div className="dw-story-side-label">
                <span>WATER WATCH</span>
                <strong>{String(stage + 1).padStart(2, "0")}/04</strong>
              </div>
            </div>

            <div className="dw-story-content">
              <div className="dw-story-progress">
                {lessonStages.map((item, index) => (
                  <button
                    key={item.scene}
                    className={index === stage ? "current" : index < stage ? "passed" : ""}
                    onClick={() => {
                      setStage(index);
                      setAutoPlay(false);
                    }}
                    aria-label={`Go to stage ${index + 1}`}
                  />
                ))}
              </div>
              <span className="dw-kicker">STAGE {stage + 1}</span>
              <h3>{lessonStages[stage].title}</h3>
              <p>{lessonStages[stage].description}</p>
              <div className="dw-story-fact">
                <span>✦</span>
                <strong>{lessonStages[stage].fact}</strong>
              </div>
              <div className="dw-story-controls">
                <button
                  className="dw-secondary-button"
                  onClick={() => {
                    setStage(0);
                    setAutoPlay(true);
                  }}
                >
                  Replay story ↺
                </button>
                <button
                  className="dw-play-button"
                  onClick={() => setAutoPlay((value) => !value)}
                >
                  {autoPlay ? "Ⅱ Pause" : "▶ Auto play"}
                </button>
                <button
                  className="dw-next-button"
                  onClick={() => {
                    if (stage === lessonStages.length - 1) {
                      setStage(0);
                    } else {
                      setStage((value) => value + 1);
                    }
                    setAutoPlay(false);
                  }}
                >
                  {stage === lessonStages.length - 1 ? "Start again" : "Next →"}
                </button>
              </div>
              <small className="dw-auto-note">
                {autoPlay ? "The next scene will appear automatically." : "Auto-play is paused. Continue when ready."}
              </small>
            </div>
          </div>

          <div className="dw-reminder-strip">
            <div className="dw-reminder-icon">!</div>
            <p>
              <strong>Remember:</strong> A leaking tap should be reported to
              a teacher or responsible adult so it can be repaired.
            </p>
          </div>
        </section>
      )}

      {activeTab === "lab" && (
        <section className="dw-lab">
          <div className="dw-section-heading">
            <span className="dw-kicker">TEXTBOOK ACTIVITY 4</span>
            <h2>The Drip Detective Lab</h2>
            <p>
              Let's find out how long it takes to fill one glass. Start the
              stopwatch when the water begins dripping and stop it when the
              glass is full.
            </p>
          </div>

          <div className="dw-lab-instructions">
            <div><b>01</b><strong>Observe</strong><small>Find a dripping tap with an adult.</small></div>
            <div><b>02</b><strong>Collect</strong><small>Collect the drips in a glass.</small></div>
            <div><b>03</b><strong>Measure</strong><small>Time how long the glass takes to fill.</small></div>
          </div>

          <div className={`dw-lab-machine ${timerRunning ? "running" : ""}`}>
            <div className="dw-lab-machine-top">
              <span>LIVE LEAK SIMULATOR</span>
              <span className="dw-live-indicator"><i /> {timerRunning ? "RECORDING" : timerFinished ? "MEASUREMENT SAVED" : "READY"}</span>
            </div>
            <div className="dw-lab-scene">
              <div className="dw-lab-pipe">
                <div className="dw-lab-handle" />
                <div className="dw-lab-tap" />
                <div className="dw-lab-nozzle" />
                {timerRunning && <div className="dw-lab-falling-drop" />}
              </div>
              <div className="dw-lab-glass">
                <div
                  className="dw-lab-water"
                  style={{ height: `${Math.min(85, dropCount * 2.8)}%` }}
                />
                <span>{Math.min(100, dropCount * 3)}%</span>
              </div>
              <div className="dw-lab-counter">
                <span>DRIPS COLLECTED</span>
                <strong>{dropCount}</strong>
                <small>{timerRunning ? "Counting every drop…" : "Automatic drop counter"}</small>
              </div>
              <div className="dw-lab-ground" />
            </div>

            <div className="dw-stopwatch">
              <div className="dw-stopwatch-label">
                <span>STOPWATCH</span>
                <small>Time taken to fill one glass</small>
              </div>
              <div className="dw-stopwatch-display">{formatTime(elapsed)}</div>
              <div className="dw-timer-controls">
                {!timerRunning ? (
                  <button className="dw-play-button" onClick={startTimer}>
                    {timerFinished ? "Start again" : elapsed > 0 ? "Resume timer" : "▶ Start timer"}
                  </button>
                ) : (
                  <button className="dw-play-button" onClick={pauseTimer}>Ⅱ Pause</button>
                )}
                <button className="dw-stop-button" onClick={finishMeasurement} disabled={!timerRunning}>
                  ■ Glass is full
                </button>
                <button className="dw-reset-button" onClick={resetTimer}>Reset ↺</button>
              </div>
              <p className="dw-timer-hint">
                For the real experiment, stop the timer when your glass is full.
                The simulator's drops are for learning, not a real measurement.
              </p>
            </div>
          </div>

          <div className="dw-measurement-card">
            <div className="dw-measurement-title">
              <div>
                <span className="dw-kicker">YOUR EXPERIMENT RECORD</span>
                <h3>How much water could add up?</h3>
              </div>
              <span className="dw-record-icon">⌁</span>
            </div>
            <label htmlFor="dw-glass-time">Time taken to fill one glass (seconds)</label>
            <div className="dw-measurement-input">
              <input
                id="dw-glass-time"
                type="number"
                min="0.1"
                step="0.1"
                placeholder="Example: 30"
                value={glassSeconds}
                onChange={(event) => setGlassSeconds(event.target.value)}
              />
              <span>seconds</span>
              <button
                onClick={() => {
                  if (elapsed > 0) setGlassSeconds((elapsed / 1000).toFixed(1));
                }}
                disabled={elapsed <= 0}
              >
                Use timer result
              </button>
            </div>
            <div className="dw-calculation">
              <div className="dw-calculation-formula">
                <span>One day</span><b>÷</b><span>Time for one glass</span><b>=</b><span>Glasses in one day</span>
              </div>
              <div className="dw-calculation-result">
                <strong>{glassesPerDay === null ? "—" : glassesPerDay.toLocaleString("en-IN")}</strong>
                <span>estimated glasses in 24 hours</span>
              </div>
              <p>
                There are 86,400 seconds in one day. This estimate assumes
                the dripping continues at the same rate all day.
              </p>
            </div>
            {timerFinished && (
              <div className="dw-saved-measurement">
                <span>✓</span> Your stopwatch measurement: {(elapsed / 1000).toFixed(1)} seconds.
              </div>
            )}
          </div>

          <div className="dw-safety-note">
            <strong>Experiment safely</strong>
            <p>
              Do this activity with a teacher or adult. Use a safe dripping
              tap or a used water bottle with a small hole made by an adult.
              Do not damage taps or use sharp objects yourself. Collect the
              water carefully and use it where suitable.
            </p>
          </div>
        </section>
      )}

      {activeTab === "rescue" && (
        <section className="dw-rescue">
          <div className="dw-section-heading">
            <span className="dw-kicker">MISSION 01 · SAVE WATER AT SCHOOL</span>
            <h2>Become a Water Rescue Ranger</h2>
            <p>
              Some actions save water and some waste it. Select every action
              that helps prevent water wastage.
            </p>
          </div>

          <div className="dw-rescue-scene">
            <div className="dw-rescue-tap">
              <div className="dw-rescue-pipe" />
              <div className="dw-rescue-nozzle" />
              <div className="dw-rescue-drop" />
              <div className="dw-rescue-puddle" />
              <span>LEAK ALERT</span>
            </div>
            <div className="dw-rescue-message">
              <span>THE SCHOOL WATER WATCH</span>
              <h3>Can you stop the waste?</h3>
              <p>
                Choose the helpful actions below. Your choices will build a
                water-saving plan for the school.
              </p>
            </div>
          </div>

          <div className="dw-action-grid">
            {savingActions.map((action) => (
              <button
                key={action.id}
                className={`dw-action-card ${savingSelected.includes(action.id) ? "selected" : ""}`}
                onClick={() => toggleSaving(action.id)}
              >
                <span className="dw-action-check">{savingSelected.includes(action.id) ? "✓" : "+"}</span>
                <strong>{action.title}</strong>
                <small>{action.detail}</small>
              </button>
            ))}
          </div>

          <div className="dw-game-controls">
            <span>{savingSelected.length} actions selected</span>
            <button className="dw-play-button" onClick={() => setShowSavingResult(true)}>
              Check my water plan
            </button>
          </div>

          {showSavingResult && (
            <div className={`dw-game-result ${savingCorrect ? "success" : ""}`}>
              <strong>{savingCorrect ? "Water rescue successful!" : "Let's improve our plan!"}</strong>
              <p>
                {savingCorrect
                  ? "Great work! Closing taps, reporting leaks, arranging repairs and using only the water we need can help prevent wastage."
                  : "Look again. Select the actions that close taps, report leaks, repair damage and use only the water needed. Avoid actions that leave water running."}
              </p>
              {savingCorrect && <span className="dw-result-stamp">WATER SAVER</span>}
            </div>
          )}

          <div className="dw-school-ideas">
            <span className="dw-kicker">MORE IDEAS FOR YOUR SCHOOL</span>
            <div className="dw-school-idea-list">
              <span>Check taps for leaks.</span>
              <span>Tell an adult when a tap is damaged.</span>
              <span>Close taps after use.</span>
              <span>Use water carefully.</span>
            </div>
          </div>
        </section>
      )}

      {activeTab === "rain" && (
        <section className="dw-rain">
          <div className="dw-section-heading">
            <span className="dw-kicker">MISSION 02 · CATCH THE RAIN</span>
            <h2>Don't let the rain go to waste!</h2>
            <p>
              Rainwater can be collected and used wisely. Explore how a
              school or home can catch rainwater.
            </p>
          </div>

          <div className="dw-rain-scene">
            <div className="dw-rain-cloud cloud-one" />
            <div className="dw-rain-cloud cloud-two" />
            <div className="dw-rain-fall"><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="dw-rain-house">
              <div className="dw-rain-roof" />
              <div className="dw-rain-wall">
                <i /><b />
              </div>
              <div className="dw-rain-gutter" />
              <div className="dw-rain-pipe" />
              <div className="dw-rain-tank">
                <div className="dw-rain-tank-water" />
                <span>RAINWATER</span>
              </div>
              <div className="dw-rain-plant"><i /><b /><span /></div>
              <div className="dw-rain-ground" />
            </div>
            <div className="dw-rain-caption">A SIMPLE RAINWATER COLLECTION IDEA</div>
          </div>

          <div className="dw-rain-explain">
            <div><b>1</b><strong>Catch</strong><small>Rain falls on the roof.</small></div>
            <div><b>2</b><strong>Guide</strong><small>Gutters and pipes guide water.</small></div>
            <div><b>3</b><strong>Collect</strong><small>Water is collected in a suitable tank.</small></div>
            <div><b>4</b><strong>Use wisely</strong><small>Use collected water for suitable purposes.</small></div>
          </div>

          <div className="dw-rain-game">
            <div className="dw-rain-game-heading">
              <span className="dw-kicker">BUILD A RAIN-SMART SCHOOL</span>
              <h3>Choose the smart rainwater actions</h3>
              <p>Select all the actions that help collect or use rainwater wisely.</p>
            </div>
            <div className="dw-rain-options">
              {rainActions.map((action) => (
                <button
                  key={action.id}
                  className={rainSelected.includes(action.id) ? "selected" : ""}
                  onClick={() => toggleRain(action.id)}
                >
                  <span>{rainSelected.includes(action.id) ? "✓" : "+"}</span>
                  <strong>{action.title}</strong>
                  <small>{action.detail}</small>
                </button>
              ))}
            </div>
            <div className="dw-game-controls">
              <span>{rainSelected.length} actions selected</span>
              <button className="dw-play-button" onClick={() => setShowRainResult(true)}>
                Check my rain plan
              </button>
            </div>
            {showRainResult && (
              <div className={`dw-game-result ${rainCorrect ? "success" : ""}`}>
                <strong>{rainCorrect ? "Rainwater plan complete!" : "One more try!"}</strong>
                <p>
                  {rainCorrect
                    ? "Excellent! Catching, guiding, storing and wisely using rainwater can help protect water."
                    : "Think about collecting rain from rooftops, storing it safely and using it wisely. Avoid wasting it."}
                </p>
              </div>
            )}
          </div>

          <div className="dw-campaign-card">
            <div className="dw-campaign-seal">JSA</div>
            <div>
              <span className="dw-kicker">DO YOU KNOW?</span>
              <h3>Jal Shakti Abhiyan</h3>
              <p>
                The Jal Shakti Abhiyan is a campaign to save and protect
                water. It encourages people to plant trees, catch rainwater
                and use water wisely.
              </p>
              <button onClick={() => setCampaignOpen((value) => !value)}>
                {campaignOpen ? "Show less" : "How can schools help? →"}
              </button>
              {campaignOpen && (
                <div className="dw-campaign-more">
                  Schools can help students learn about fixing leaks,
                  collecting rainwater and using water wisely. Small actions
                  can help protect water and spread awareness.
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <footer className="dw-footer">
        <div className="dw-footer-drop">滴</div>
        <div>
          <strong>Every drop counts. Every action matters.</strong>
          <p>Learn it. Notice it. Save it.</p>
        </div>
        <button onClick={() => {
          setActiveTab("journey");
          setStage(0);
          setAutoPlay(true);
        }}>
          Replay lesson ↺
        </button>
      </footer>
    </div>
  );
}

export default DrippingWater;
