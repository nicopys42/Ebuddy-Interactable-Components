import React, { useEffect, useState } from "react";
import "./FromFibresToThreads.css";

const stages = [
  { title: "The journey begins", duration: 18 },
  { title: "Meet the fibre", duration: null },
  { title: "The art of spinning", duration: null },
  { title: "Operate the charkha", duration: null },
  { title: "Spin Master challenge", duration: null },
  { title: "The story of khadi", duration: null },
  { title: "Thread champion", duration: null },
];

const sequence = [
  {
    id: "cotton",
    label: "Take loose cotton fibres",
    detail: "Start with soft cotton.",
  },
  {
    id: "pull",
    label: "Pull the cotton into a strand",
    detail: "Gently draw the fibres out.",
  },
  {
    id: "twist",
    label: "Twist the fibres together",
    detail: "Twisting makes the strand stronger.",
  },
  {
    id: "wind",
    label: "Wind the thread around a pencil",
    detail: "Keep twisting and adding cotton.",
  },
];

const shuffle = [...sequence].sort(() => Math.random() - 0.5);

export default function FromFibresToThreads() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(18);
  const [twists, setTwists] = useState(0);
  const [wheelTurns, setWheelTurns] = useState(0);
  const [selectedSteps, setSelectedSteps] = useState([]);
  const [showFact, setShowFact] = useState(false);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [gameComplete, setGameComplete] = useState(false);
  const [visited, setVisited] = useState([]);

  const current = stages[stage];

  // Reset stage-specific feedback whenever the learner changes stages
  useEffect(() => {
    setFeedback("");
    setAnswer("");
  }, [stage]);

  // Run the introduction timer only on the first stage
  useEffect(() => {
    if (stage !== 0) return;

    setSeconds(18);

    const interval = setInterval(() => {
      setSeconds((value) => Math.max(0, value - 1));
    }, 1000);

    const timeout = setTimeout(() => {
      setSeconds(0);
      setStage(1);
    }, 18000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [stage]);

  const goTo = (next) => {
    setStage(Math.max(0, Math.min(next, stages.length - 1)));
    setShowFact(false);
  };

  const markVisited = (id) => {
    setVisited((old) => (old.includes(id) ? old : [...old, id]));
  };

  const twistCotton = () => {
    setTwists((value) => Math.min(value + 1, 8));
    markVisited("fibre");
  };

  const turnWheel = () => {
    setWheelTurns((value) => Math.min(value + 1, 8));
    markVisited("wheel");
  };

  const chooseStep = (id) => {
    if (selectedSteps.includes(id) || gameComplete) return;

    const next = [...selectedSteps, id];
    setSelectedSteps(next);

    const expected = sequence[next.length - 1].id;

    if (id !== expected) {
      setFeedback("Not quite! Think about what we do first. Try again.");
      setSelectedSteps([]);
      return;
    }

    setFeedback("Correct! " + sequence[next.length - 1].detail);

    if (next.length === sequence.length) {
      setGameComplete(true);
      markVisited("game");
    }
  };

  const checkKhadiAnswer = () => {
    if (answer === "correct") {
      setFeedback(
        "Excellent! Khadi is cloth made by spinning thread and weaving it into fabric.",
      );
      markVisited("khadi");
    } else {
      setFeedback(
        "Try again. Think about the cloth made using hand-spun thread.",
      );
    }
  };

  const canContinue =
    (stage !== 2 || twists >= 5) &&
    (stage !== 3 || wheelTurns >= 5) &&
    (stage !== 4 || gameComplete) &&
    (stage !== 5 || visited.includes("khadi"));

  return (
    <div className="spin-lab">
      <header className="spin-lab-header">
        <div>
          <span className="spin-kicker">CHAPTER 08 · TEXTILE WORKSHOP</span>
          <h2>From Fibres to Threads</h2>
          <p>Discover how a tiny fibre becomes a strong, useful thread.</p>
        </div>
        <div className="spin-stage-count">
          <strong>{String(stage + 1).padStart(2, "0")}</strong>
          <span>OF 07</span>
        </div>
      </header>

      <div className="spin-progress">
        <div style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
      </div>

      <div className="spin-stage-heading">
        <div>
          <span>YOUR WORKSHOP</span>
          <h3>{current.title}</h3>
        </div>
        {current.duration !== null && (
          <div className="spin-timer">
            <span className="spin-timer-dot" />
            Moving to next stage in <strong>{seconds}s</strong>
          </div>
        )}
      </div>

      {stage === 0 && (
        <section className="spin-scene">
          <div className="spin-intro-art">
            <div className="cotton-cloud">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="intro-thread" />
            <div className="intro-spool">
              <span />
            </div>
          </div>
          <div className="spin-copy">
            <span className="spin-label">A LITTLE FIBRE, A BIG JOURNEY</span>
            <h3>How is thread made?</h3>
            <p>
              Look closely at a piece of cotton. It is made up of tiny,
              hair-like fibres. When these fibres are twisted together, they
              form a thread.
            </p>
            <p className="spin-hint">
              Watch the cotton travel through the workshop. You can also move
              ahead whenever you are ready.
            </p>
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="spin-scene">
          <div className="spin-visual fibre-lab">
            <div className="fibre-cloud">
              {Array.from({ length: 9 }).map((_, i) => (
                <i key={i} />
              ))}
            </div>
            <div className={`fibre-strand ${twists >= 3 ? "twisted" : ""}`} />
            <div className="fibre-counter">{twists} / 5 twists</div>
          </div>
          <div className="spin-copy">
            <span className="spin-label">DISCOVERY 01 · THE FIBRE</span>
            <h3>Meet the tiny building blocks</h3>
            <p>
              A thin, hair-like strand that comes from cotton is called a
              <strong> fibre</strong>. Pull the cotton gently to make a strand.
            </p>
            <p>Now twist it. Notice how the loose fibres come together.</p>
            <button className="spin-action" onClick={twistCotton}>
              Twist the cotton strand
            </button>
            {twists >= 5 && (
              <div className="spin-success">
                The fibres are coming together. Well done!
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="spin-scene">
          <div className="spin-visual pencil-lab">
            <div className="cotton-source">
              <span />
              <span />
              <span />
            </div>
            <div
              className={`thread-line ${twists >= 5 ? "thread-strong" : ""}`}
            />
            <div className="pencil">
              <span
                className="pencil-wrap"
                style={{ height: `${Math.min(twists * 9, 72)}%` }}
              />
            </div>
            <div className="pencil-label">PENCIL</div>
            <div className="fibre-counter">{twists} twists completed</div>
          </div>
          <div className="spin-copy">
            <span className="spin-label">DISCOVERY 02 · MAKING THREAD</span>
            <h3>Twist, pull and wind</h3>
            <p>
              Take a pencil and wind the cotton strand around it. Keep twisting
              and adding more cotton to the strand.
            </p>
            <p>
              This process of twisting fibres together to make thread or yarn is
              called <strong>spinning</strong>.
            </p>
            <div className="spin-definition">
              <span>REMEMBER THIS WORD</span>
              <strong>SPINNING</strong>
              <p>Twisting fibres together to make thread or yarn.</p>
            </div>
          </div>
        </section>
      )}

      {stage === 3 && (
        <section className="spin-scene">
          <div className="spin-visual charkha-lab">
            <div
              className="charkha-wheel"
              style={{
                transform: `rotate(${wheelTurns * 360}deg)`,
                transition: "transform 0.8s ease-in-out",
              }}
            >
              {" "}
              <div className="wheel-ring">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <span />
              </div>
            </div>
            <div className="charkha-frame">
              <span />
              <span />
              <span />
            </div>
            <div className="charkha-thread" />
            <div className="charkha-spool">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="wheel-count">{wheelTurns} turns</div>
          </div>
          <div className="spin-copy">
            <span className="spin-label">DISCOVERY 03 · THE CHARKHA</span>
            <h3>Spin like a craftsperson</h3>
            <p>
              A charkha or spinning wheel helps spin thread from cotton. It
              works on the same idea as twisting cotton around a pencil.
            </p>
            <p>Turn the wheel and watch the thread wind onto the spool.</p>
            <button className="spin-action" onClick={turnWheel}>
              Turn the charkha
            </button>
            {wheelTurns >= 5 && (
              <div className="spin-success">
                Your thread is winding onto the spool!
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 4 && (
        <section className="spin-game">
          <div className="spin-game-heading">
            <span className="spin-label">THE WORKSHOP CHALLENGE</span>
            <h3>Spin Master: Rescue the Thread</h3>
            <p>
              The workshop steps are mixed up. Put them in the correct order to
              make a thread!
            </p>
          </div>
          <div className="spin-game-layout">
            <div className="spin-step-options">
              {shuffle.map((item) => (
                <button
                  key={item.id}
                  className={`spin-step-option ${
                    selectedSteps.includes(item.id) ? "chosen" : ""
                  }`}
                  onClick={() => chooseStep(item.id)}
                  disabled={selectedSteps.includes(item.id) || gameComplete}
                >
                  <span>{selectedSteps.includes(item.id) ? "✓" : "＋"}</span>
                  {item.label}
                </button>
              ))}
            </div>
            <div className="spin-order-board">
              <span>YOUR THREAD-MAKING ORDER</span>
              {sequence.map((item, index) => (
                <div
                  className={`spin-order-slot ${selectedSteps[index] ? "filled" : ""}`}
                  key={item.id}
                >
                  <b>{index + 1}</b>
                  <span>
                    {selectedSteps[index]
                      ? sequence.find((s) => s.id === selectedSteps[index])
                          ?.label
                      : "Choose a step"}
                  </span>
                </div>
              ))}
              {gameComplete && (
                <div className="spin-success">
                  Workshop complete! You made the correct sequence.
                </div>
              )}
              {feedback && <p className="spin-feedback">{feedback}</p>}
              <button
                className="spin-reset"
                onClick={() => {
                  setSelectedSteps([]);
                  setGameComplete(false);
                  setFeedback("");
                }}
              >
                Restart challenge
              </button>
            </div>
          </div>
        </section>
      )}

      {stage === 5 && (
        <section className="spin-scene khadi-scene">
          <div className="khadi-art">
            <div className="khadi-sun" />

            <div className="khadi-process">
              <div className="khadi-step">
                <div className="khadi-cotton">
                  <span />
                  <span />
                  <span />
                </div>
                <strong>COTTON</strong>
                <small>Soft natural fibres</small>
              </div>

              <div className="khadi-arrow">→</div>

              <div className="khadi-step">
                <div className="khadi-yarn">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <strong>SPUN THREAD</strong>
                <small>Fibres twisted together</small>
              </div>

              <div className="khadi-arrow">→</div>

              <div className="khadi-step">
                <div className="khadi-fabric">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <span key={i} />
                  ))}
                </div>
                <strong>KHADI</strong>
                <small>Hand-spun and hand-woven cloth</small>
              </div>
            </div>

            <div className="khadi-caption">
              FROM COTTON FIBRES TO KHADI CLOTH
            </div>
          </div>
          <div className="spin-copy">
            <span className="spin-label">DID YOU KNOW?</span>
            <h3>The story of khadi</h3>
            <p>
              Gandhi ji showed how important it is for people to become
              self-sufficient. Making our own cloth by spinning thread from
              cotton and weaving it into fabric became a symbol of India's
              freedom struggle.
            </p>
            <p>
              Cloth made this way is known as <strong>khadi</strong>.
            </p>
            <div className="spin-question">
              <h4>Quick question</h4>
              <p>What is khadi?</p>
              <label className={answer === "wrong" ? "selected" : ""}>
                <input
                  type="radio"
                  name="khadi"
                  checked={answer === "wrong"}
                  onChange={() => setAnswer("wrong")}
                />
                Cloth made from synthetic fibres
              </label>
              <label className={answer === "correct" ? "selected" : ""}>
                <input
                  type="radio"
                  name="khadi"
                  checked={answer === "correct"}
                  onChange={() => setAnswer("correct")}
                />
                Cloth made by spinning thread and weaving it into fabric
              </label>
              <button className="spin-action" onClick={checkKhadiAnswer}>
                Check answer
              </button>
              {feedback && <p className="spin-feedback">{feedback}</p>}
            </div>
          </div>
        </section>
      )}

      {stage === 6 && (
        <section className="spin-finish">
          <div className="finish-thread-art">
            <div className="finish-spool">
              <span />
            </div>
            <div className="finish-ribbon" />
          </div>
          <span className="spin-label">WORKSHOP COMPLETED</span>
          <h3>You are a Thread Champion!</h3>
          <p>
            You explored fibres, practised twisting, operated a virtual charkha
            and learned how khadi is made.
          </p>
          <div className="finish-facts">
            <div>
              <strong>FIBRE</strong>
              <span>A thin, hair-like strand</span>
            </div>
            <div>
              <strong>SPINNING</strong>
              <span>Twisting fibres into thread</span>
            </div>
            <div>
              <strong>KHADI</strong>
              <span>Cloth made using hand-spun thread</span>
            </div>
          </div>
          <button
            className="spin-action"
            onClick={() => {
              setTwists(0);
              setWheelTurns(0);
              setSelectedSteps([]);
              setGameComplete(false);
              setVisited([]);
              setAnswer("");
              setFeedback("");
              setShowFact(false);
              setSeconds(18);
              setStage(0);
            }}
          >
            Explore again ↻
          </button>
        </section>
      )}

      <div className="spin-navigation">
        <button
          className="spin-previous"
          onClick={() => goTo(stage - 1)}
          disabled={stage === 0}
        >
          ← Previous
        </button>
        <span>
          {stage + 1} of {stages.length} stages
        </span>
        <button
          className="spin-next"
          onClick={() => goTo(stage + 1)}
          disabled={stage === 6 || !canContinue}
        >
          {stage === 5 ? "Finish workshop →" : "Next discovery →"}
        </button>
      </div>
    </div>
  );
}
