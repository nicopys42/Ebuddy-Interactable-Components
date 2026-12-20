
import React, { useEffect, useState } from "react";
import "./PatternsWithThreads.css";

const stages = [
  "Nature's Weavers",
  "The Art of Weaving",
  "Indian Handloom",
  "From Fibre to Thread",
  "Discover Fibres",
  "Stitch and Create",
  "Embroidery and Reuse",
  "The Thread Challenge",
];

const embroidery = [
  ["Chikankari", "Lucknow, Uttar Pradesh"],
  ["Banjara", "Rajasthan"],
  ["Kantha", "West Bengal, Odisha and Tripura"],
  ["Gota", "Rajasthan"],
  ["Phulkari", "Punjab"],
  ["Toda", "Tamil Nadu"],
  ["Kashmiri", "Kashmir"],
  ["Khneng", "Meghalaya"],
];

const lifeCycle = [
  "Silk moth lays eggs",
  "Eggs hatch into tiny caterpillars",
  "Caterpillars eat mulberry leaves and grow",
  "Caterpillars spin cocoons",
  "Adult moth comes out of the cocoon",
  "The cycle begins again",
];

const fibreTypes = [
  { name: "Bamboo", type: "Natural" },
  { name: "Cotton", type: "Natural" },
  { name: "Linen", type: "Natural" },
  { name: "Wool", type: "Natural" },
  { name: "Silk", type: "Natural" },
  { name: "Nylon", type: "Synthetic" },
  { name: "Rayon", type: "Synthetic" },
  { name: "Polyester", type: "Synthetic" },
  { name: "Terylene", type: "Synthetic" },
];

const quizQuestions = [
  {
    question: "What is weaving?",
    options: [
      "Cutting cloth into pieces",
      "Crossing threads over and under",
      "Twisting cotton fibres",
    ],
    answer: 1,
    explain: "Weaving crosses one set of threads over and under another to make fabric.",
  },
  {
    question: "What is the instrument used for traditional hand weaving?",
    options: ["Loom", "Charkha", "Needle"],
    answer: 0,
    explain: "A loom is used to weave threads into handloom fabric.",
  },
  {
    question: "What is the process of twisting fibres to make thread called?",
    options: ["Stitching", "Spinning", "Dyeing"],
    answer: 1,
    explain: "Spinning twists fibres together to make thread or yarn.",
  },
  {
    question: "Which of these comes from the cocoon of a silk moth?",
    options: ["Cotton", "Wool", "Silk"],
    answer: 2,
    explain: "Silk thread is gently drawn from the cocoon of the silk moth.",
  },
  {
    question: "Which bird stitches the edges of leaves to make its nest?",
    options: ["Tailorbird", "Baya weaver", "Peacock"],
    answer: 0,
    explain: "The tailorbird uses plant fibres or spider silk to stitch leaves together.",
  },
  {
    question: "Where does Phulkari embroidery come from?",
    options: ["Meghalaya", "Punjab", "Tamil Nadu"],
    answer: 1,
    explain: "Phulkari is a traditional embroidery from Punjab.",
  },
];

export default function PatternsWithThreads() {
  const [stage, setStage] = useState(0);
  const [showFact, setShowFact] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [seconds, setSeconds] = useState(35);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [weave, setWeave] = useState(Array(24).fill(false));
  const [weaveDone, setWeaveDone] = useState(false);
  const [selectedFibre, setSelectedFibre] = useState(null);
  const [fibreAnswer, setFibreAnswer] = useState("");
  const [fibreFeedback, setFibreFeedback] = useState("");
  const [cycleOrder, setCycleOrder] = useState([]);
  const [cycleFeedback, setCycleFeedback] = useState("");
  const [stitchCount, setStitchCount] = useState(0);
  const [selectedEmbroidery, setSelectedEmbroidery] = useState(null);
  const [reuseChoice, setReuseChoice] = useState("");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizFinished, setQuizFinished] = useState(false);

  const isInteractiveStage = [1, 4, 5, 6, 7].includes(stage);
  const isComplete = completed.includes(stage);

  useEffect(() => {
    if (paused || showFact || isInteractiveStage || stage === 7 || stage === 0 || stage === 6) return;
    const timer = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setStage((current) => Math.min(current + 1, stages.length - 1));
          return 35;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [paused, showFact, stage, isInteractiveStage]);

  function goTo(next) {
    setCompleted((old) => old.includes(stage) ? old : [...old, stage]);
    setStage(Math.max(0, Math.min(next, stages.length - 1)));
    setSeconds(35);
    setPaused(false);
    setShowFact(false);
    setFeedback("");
  }

  function markComplete() {
    setCompleted((old) => old.includes(stage) ? old : [...old, stage]);
  }

  function toggleWeave(index) {
    if (weaveDone) return;
    setWeave((old) => old.map((v, i) => i === index ? !v : v));
  }

  function checkWeave() {
    const count = weave.filter(Boolean).length;
    if (count >= 10) {
      setWeaveDone(true);
      setFeedback("Beautiful! You have created a woven pattern by crossing strips.");
      markComplete();
    } else {
      setFeedback("Keep weaving! Select more strips to complete your mat.");
    }
  }

  function checkFibre() {
    if (!selectedFibre || !fibreAnswer) {
      setFibreFeedback("Choose a material and its fibre type first.");
      return;
    }
    const correct = fibreTypes.find((f) => f.name === selectedFibre)?.type;
    if (correct === fibreAnswer) {
      setFibreFeedback(`Correct! ${selectedFibre} is a ${correct.toLowerCase()} fibre.`);
      markComplete();
    } else {
      setFibreFeedback("Not quite. Think about whether this material comes from nature or is made by humans.");
    }
  }

  function addCycleItem(item) {
    if (cycleOrder.includes(item)) return;
    const next = [...cycleOrder, item];
    setCycleOrder(next);
    if (next.length === lifeCycle.length) {
      const correct = next.every((v, i) => v === lifeCycle[i]);
      setCycleFeedback(correct ? "Excellent! You arranged the silkworm life cycle correctly." : "Good try! Reset and arrange the stages in the correct order.");
      if (correct) markComplete();
    }
  }

  function answerQuiz(index) {
    if (quizAnswer !== null) return;
    setQuizAnswer(index);
    if (index === quizQuestions[quizIndex].answer) {
      setQuizScore((s) => s + 1);
    }
  }

  function nextQuiz() {
    if (quizIndex + 1 >= quizQuestions.length) {
      setQuizFinished(true);
      markComplete();
    } else {
      setQuizIndex((i) => i + 1);
      setQuizAnswer(null);
    }
  }

  const currentQuiz = quizQuestions[quizIndex];

  return (
    <main className="pwt">
      <header className="pwt-hero">
        <div className="pwt-hero-copy">
          <span className="pwt-kicker">CLASS 5 • CLOTHES — HOW THINGS ARE MADE</span>
          <h1>Patterns with Threads</h1>
          <p>Discover how nature weaves, how threads become cloth, and how people create beautiful patterns.</p>
          <div className="pwt-hero-tags">
            <span>8 learning stops</span>
            <span>Hands-on activities</span>
            <span>Creative games</span>
          </div>
        </div>
        <div className="pwt-hero-art" aria-label="Animated woven threads">
          <div className="pwt-thread-orbit orbit-one" />
          <div className="pwt-thread-orbit orbit-two" />
          <div className="pwt-loom-art">
            {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
          </div>
          <div className="pwt-hero-label">THREADS TELL STORIES</div>
        </div>
      </header>

      <section className="pwt-progress">
        <div className="pwt-progress-top">
          <span>YOUR LEARNING JOURNEY</span>
          <strong>{completed.length} / {stages.length} completed</strong>
        </div>
        <div className="pwt-progress-track"><span style={{ width: `${(completed.length / stages.length) * 100}%` }} /></div>
        <div className="pwt-stage-dots">
          {stages.map((name, i) => (
            <button key={name} className={i === stage ? "active" : completed.includes(i) ? "done" : ""} onClick={() => goTo(i)} title={name}>
              {i + 1}
            </button>
          ))}
        </div>
      </section>

      <section className="pwt-workspace">
        <div className="pwt-stage-heading">
          <div>
            <span className="pwt-kicker">STOP {stage + 1} OF {stages.length}</span>
            <h2>{stages[stage]}</h2>
          </div>
          {stage > 0 && stage < 7 && (
            <div className="pwt-timer"><span className="pwt-timer-pulse" /> {isInteractiveStage ? "Activity mode" : `${seconds}s`}</div>
          )}
        </div>

        {stage === 0 && (
          <div className="pwt-section">
            <div className="pwt-nature-scene">
              <div className="pwt-branch"><span className="pwt-nest"><i /><i /><i /><i /></span></div>
              <div className="pwt-spider-web"><i /><i /><i /><i /><b /></div>
              <div className="pwt-bird">BAYA WEAVER</div>
            </div>
            <div className="pwt-copy-card">
              <span className="pwt-kicker">NATURE'S HIDDEN ARTISTS</span>
              <h3>Weavers were at work long before humans!</h3>
              <p>Birds build nests and spiders spin webs. Nature is full of hidden artists — animals, birds and insects that weave, stitch, design and even glue things together.</p>
              <p>The male <strong>baya weaver</strong> builds a beautiful hanging nest from grass. It weaves strands over and under to make the nest strong. The nest is shaped like a pouch and hangs from a tree branch.</p>
              <p>Weaving means combining strips or threads by crossing one set vertically and another horizontally, over and under, to form a fabric or useful object.</p>
              <button className="pwt-fact-trigger" onClick={() => setShowFact(!showFact)}>Did you know? {showFact ? "Hide fact" : "Meet the expert weaver"}</button>
              {showFact && <div className="pwt-fact-panel"><strong>The baya weaver's skill</strong><p>Expert weaverbirds make very fine nests, while young birds that are still learning make rougher ones.</p></div>}
            </div>
            <div className="pwt-note">People also weave natural materials such as coconut fibre, palm reeds, bamboo, grass, jute, cotton and silk into mats, baskets and sheets.</div>
          </div>
        )}

        {stage === 1 && (
          <div className="pwt-section">
            <div className="pwt-copy-card">
              <span className="pwt-kicker">ACTIVITY 1 • WEAVE A MAT</span>
              <h3>Over, under, over, under!</h3>
              <p>In weaving, one set of threads lies vertically and another horizontally. They cross over and under each other to make a strong fabric.</p>
              <p>Tap the strips to weave your own colourful mat. Try to cover at least ten crossings.</p>
              <div className="pwt-loom-board">
                <div className="pwt-warp">
                  {Array.from({ length: 6 }, (_, i) => <span key={i} />)}
                </div>
                <div className="pwt-weft">
                  {Array.from({ length: 4 }, (_, row) => (
                    <div className="pwt-weft-row" key={row}>
                      {Array.from({ length: 6 }, (_, col) => {
                        const index = row * 6 + col;
                        return <button key={index} className={weave[index] ? "woven" : ""} onClick={() => toggleWeave(index)} aria-label={`Weaving crossing ${index + 1}`} />;
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <div className="pwt-action-row">
                <button className="pwt-primary" onClick={checkWeave}>Check my mat</button>
                <button className="pwt-secondary" onClick={() => { setWeave(Array(24).fill(false)); setWeaveDone(false); setFeedback(""); }}>Start again</button>
              </div>
              {feedback && <div className="pwt-feedback">{feedback}</div>}
            </div>
            <div className="pwt-side-card">
              <h3>Try another material</h3>
              <p>The textbook suggests trying materials other than paper strips.</p>
              <div className="pwt-materials"><span>Strings</span><span>Ribbons</span><span>Ropes</span><span>Reeds</span></div>
              <div className="pwt-mini-fact"><strong>Think about it</strong><p>Can you use the same over-under method to make a basket?</p></div>
            </div>
          </div>
        )}

        {stage === 2 && (
          <div className="pwt-section">
            <div className="pwt-copy-card">
              <span className="pwt-kicker">TRADITIONS OF WEAVING</span>
              <h3>India's handloom heritage</h3>
              <p>People in India knew how to weave even 4,000 years ago. Traditional weaving is done by hand on an instrument called a <strong>loom</strong>. The cloth made this way is called <strong>handloom fabric</strong>.</p>
              <p>India was the first country to cultivate and use cotton to make clothes. Indian muslin was so fine that it was known as <strong>“woven air”</strong> — a whole saree could pass through a ring.</p>
              <div className="pwt-tradition-grid">
                <article><div className="pwt-fabric fabric-kanjee" /><strong>Kanjeevaram</strong><span>Tamil Nadu</span></article>
                <article><div className="pwt-fabric fabric-pashmina" /><strong>Pashmina</strong><span>Kashmir</span></article>
                <article><div className="pwt-fabric fabric-ikat" /><strong>Ikat</strong><span>Odisha and Gujarat</span></article>
              </div>
              <div className="pwt-fact-panel"><strong>Why is weaving special?</strong><p>Weaving provides work to many families and keeps traditional skills and designs alive. Textile mills also use modern machines to spin thread and weave cloth in large quantities.</p></div>
            </div>
            <div className="pwt-side-card">
              <div className="pwt-loom-mini"><span /><span /><span /><span /><span /></div>
              <h3>Look closely</h3>
              <p>Use a magnifying glass or your mobile camera zoom to observe the criss-cross pattern in a piece of cloth, just as in textbook Activity 2.</p>
              <button className="pwt-primary" onClick={() => { setShowFact(!showFact); markComplete(); }}>{showFact ? "Observation noted ✓" : "I observed a cloth pattern"}</button>
              {showFact && <p className="pwt-feedback">Great observation! Threads cross each other to form the fabric.</p>}
            </div>
          </div>
        )}

        {stage === 3 && (
          <div className="pwt-section">
            <div className="pwt-copy-card">
              <span className="pwt-kicker">ACTIVITY 3 • SPINNING</span>
              <h3>How does a fibre become a thread?</h3>
              <div className="pwt-spinning-art"><div className="pwt-cotton" /><div className="pwt-spindle"><i /></div><div className="pwt-yarn" /></div>
              <ol className="pwt-steps">
                <li>Gently pull a ball of cotton to make a strand.</li>
                <li>Twist the strand slowly with your fingers. It becomes stronger as you pull and spin it.</li>
                <li>Wind the cotton strand around a pencil, twisting and adding more cotton.</li>
              </ol>
              <p>This process of twisting cotton fibres together to make thread or yarn is called <strong>spinning</strong>. A <strong>charkha</strong> or spinning wheel helps spin thread from cotton.</p>
              <p>A thin, hair-like strand that can be obtained by untwisting cotton thread is called a <strong>fibre</strong>.</p>
              <div className="pwt-fact-panel"><strong>Did you know? — Khadi</strong><p>Gandhi ji encouraged self-sufficiency. Spinning thread from cotton and weaving it into cloth became a symbol of the freedom struggle and the path to becoming atmanirbhar. Cloth made this way is called <strong>khadi</strong>.</p></div>
            </div>
            <div className="pwt-side-card">
              <h3>Spin the thread</h3>
              <p>Tap the wheel to watch the cotton strand twist into yarn.</p>
              <button className="pwt-spin-button" onClick={() => { document.querySelector(".pwt-spindle")?.classList.toggle("spinning"); markComplete(); }}>Spin cotton</button>
              <div className="pwt-mini-fact"><strong>Remember</strong><p>Fibre → Spinning → Thread or yarn → Weaving → Fabric</p></div>
            </div>
          </div>
        )}

        {stage === 4 && (
          <div className="pwt-section">
            <div className="pwt-copy-card">
              <span className="pwt-kicker">NATURAL AND SYNTHETIC FIBRES</span>
              <h3>Where do fibres come from?</h3>
              <p>Fibres do not come only from cotton. Some come from natural sources, while synthetic fibres are made by humans using artificial materials.</p>
              <div className="pwt-fibre-grid">
                {fibreTypes.map((f) => <button key={f.name} className={selectedFibre === f.name ? "selected" : ""} onClick={() => { setSelectedFibre(f.name); setFibreAnswer(""); setFibreFeedback(""); }}>{f.name}</button>)}
              </div>
              {selectedFibre && <div className="pwt-fibre-question">
                <strong>{selectedFibre}: which group does it belong to?</strong>
                <div className="pwt-choice-row">
                  <button className={fibreAnswer === "Natural" ? "selected" : ""} onClick={() => setFibreAnswer("Natural")}>Natural fibre</button>
                  <button className={fibreAnswer === "Synthetic" ? "selected" : ""} onClick={() => setFibreAnswer("Synthetic")}>Synthetic fibre</button>
                </div>
                <button className="pwt-primary" onClick={checkFibre}>Check answer</button>
                {fibreFeedback && <p className="pwt-feedback">{fibreFeedback}</p>}
              </div>}
              <div className="pwt-fact-panel"><strong>Silk comes from a cocoon</strong><p>Silk comes from the cocoon of a small insect called the silk moth. The cocoons are put in hot water and the silk thread is gently pulled out to make silk fabric.</p></div>
            </div>
            <div className="pwt-side-card">
              <h3>Silkworm life cycle</h3>
              <p>Tap the stages in the correct order.</p>
              <div className="pwt-cycle">
                {lifeCycle.map((item, i) => <button key={item} disabled={cycleOrder.includes(item)} onClick={() => addCycleItem(item)}>{cycleOrder.includes(item) ? `✓ ${i + 1}. ${item}` : `＋ ${item}`}</button>)}
              </div>
              <button className="pwt-secondary" onClick={() => { setCycleOrder([]); setCycleFeedback(""); }}>Reset life cycle</button>
              {cycleFeedback && <p className="pwt-feedback">{cycleFeedback}</p>}
              <p className="pwt-small-note">India is the largest producer of jute in the world.</p>
            </div>
          </div>
        )}

        {stage === 5 && (
          <div className="pwt-section">
            <div className="pwt-copy-card">
              <span className="pwt-kicker">CRAFTING WITH NEEDLE AND THREAD</span>
              <h3>Nature has its own tailor!</h3>
              <div className="pwt-tailorbird-scene"><div className="pwt-leaf" /><div className="pwt-tailorbird"><i /></div><span>THE TAILORBIRD</span></div>
              <p>The tiny green <strong>tailorbird</strong> stitches the edges of a big leaf together using plant fibres or spider silk. It pokes holes along the leaf edge and pulls the thread through its beak, like a tailor sewing cloth. The leaf becomes a soft, safe nest for its eggs and babies.</p>
              <div className="pwt-fact-panel"><strong>Another special wool</strong><p>Pashmina wool comes from the Changthangi goat found in the cold mountains of Ladakh. People hand-spin and weave this wool into very soft shawls.</p></div>
              <h3>Learn the running stitch</h3>
              <p>In the textbook activity, thread passes up and down through cloth in a straight line: up at A, down at B, up at C, down at D. This is called a <strong>running stitch</strong>.</p>
              <div className="pwt-stitch-board">
                <div className="pwt-stitch-line">{Array.from({ length: 8 }, (_, i) => <button key={i} onClick={() => setStitchCount((c) => Math.min(c + 1, 8))} className={i < stitchCount ? "stitched" : ""} aria-label={`Stitch ${i + 1}`} />)}</div>
                <p>{stitchCount} of 8 stitches completed</p>
                <button className="pwt-primary" onClick={() => { setStitchCount(0); }}>Undo all stitches</button>
                {stitchCount === 8 && <p className="pwt-feedback">Lovely running stitch! You have joined the points in a line.</p>}
              </div>
            </div>
            <div className="pwt-side-card">
              <h3>Leaf craft challenge</h3>
              <p>Textbook Activity 5: use broad leaves such as palash, teak or jackfruit. If leaves are unavailable, use paper. Join pieces with small twigs or toothpicks to make a plate or spoon.</p>
              <div className="pwt-leaf-craft"><div /><div /><div /></div>
              <div className="pwt-safety"><strong>Safety reminder</strong><p>Needles must be handled carefully with adult supervision. Never play with needles.</p></div>
              <button className="pwt-primary" onClick={() => { markComplete(); setFeedback("Craft idea saved! Try this activity with an adult or teacher."); }}>I understand the craft activity</button>
              {feedback && <p className="pwt-feedback">{feedback}</p>}
            </div>
          </div>
        )}

        {stage === 6 && (
          <div className="pwt-section">
            <div className="pwt-copy-card">
              <span className="pwt-kicker">STITCH AND DECORATE</span>
              <h3>Every stitch tells a story</h3>
              <p>People in different parts of India use different stitches to join and decorate cloth. Each stitch tells a story about a place, its people and its traditions.</p>
              <p>Match an embroidery style to its place of origin:</p>
              <div className="pwt-embroidery-list">
                {embroidery.map(([name, place]) => <button key={name} className={selectedEmbroidery === name ? "selected" : ""} onClick={() => setSelectedEmbroidery(name)}><strong>{name}</strong><span>{selectedEmbroidery === name ? place : "Tap to reveal origin"}</span></button>)}
              </div>
              <div className="pwt-fact-panel"><strong>Bandhani</strong><p>Bandhani is a type of tie-dye. Small parts of cloth are tied and dyed by hand using just fingers and thread to make dots, circles and patterns.</p></div>
              <div className="pwt-fact-panel"><strong>Kala cotton</strong><p>Kala (black) cotton grows without chemicals or extra water. Weavers in Gujarat hand-spin and weave it into strong, eco-friendly fabric.</p></div>
            </div>
            <div className="pwt-side-card">
              <h3>Give old cloth a new life</h3>
              <p>People often pass clothes that no longer fit to younger siblings or someone who can use them. Old cloth can also become something new.</p>
              <div className="pwt-reuse-art"><div className="pwt-quilt">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div></div>
              <p>Small pieces of cloth can be joined together to make beautiful quilts. Reusing cloth reduces waste.</p>
              <div className="pwt-choice-row">
                <button className={reuseChoice === "reuse" ? "selected" : ""} onClick={() => setReuseChoice("reuse")}>Reuse an old shirt as a cleaning cloth</button>
                <button className={reuseChoice === "throw" ? "selected" : ""} onClick={() => setReuseChoice("throw")}>Throw it away</button>
              </div>
              {reuseChoice && <p className="pwt-feedback">{reuseChoice === "reuse" ? "Great choice! Reusing old cloth helps reduce waste." : "Think again. The chapter encourages us to reuse or recycle old clothes instead of throwing them away."}</p>}
            </div>
          </div>
        )}

        {stage === 7 && (
          <div className="pwt-section pwt-final-section">
            <div className="pwt-copy-card">
              <span className="pwt-kicker">FINAL GAME • THE THREAD CHALLENGE</span>
              <h3>{quizFinished ? "You completed the thread challenge!" : currentQuiz.question}</h3>
              {!quizFinished ? (
                <>
                  <div className="pwt-quiz-count">QUESTION {quizIndex + 1} / {quizQuestions.length}</div>
                  <div className="pwt-quiz-options">
                    {currentQuiz.options.map((option, i) => <button key={option} disabled={quizAnswer !== null} className={quizAnswer === i ? (i === currentQuiz.answer ? "correct" : "incorrect") : ""} onClick={() => answerQuiz(i)}>{option}</button>)}
                  </div>
                  {quizAnswer !== null && <div className="pwt-feedback"><strong>{quizAnswer === currentQuiz.answer ? "Correct!" : "Not quite!"}</strong><p>{currentQuiz.explain}</p><button className="pwt-primary" onClick={nextQuiz}>{quizIndex === quizQuestions.length - 1 ? "See my result" : "Next question"}</button></div>}
                </>
              ) : (
                <div className="pwt-result">
                  <div className="pwt-result-medal">THREAD<br />EXPLORER</div>
                  <h3>You scored {quizScore} out of {quizQuestions.length}</h3>
                  <p>You explored weaving, fibres, spinning, stitching and India's textile traditions.</p>
                  <button className="pwt-primary" onClick={() => { setQuizIndex(0); setQuizScore(0); setQuizAnswer(null); setQuizFinished(false); setStage(0); setCompleted([]); }}>Explore again</button>
                </div>
              )}
            </div>
            <div className="pwt-side-card">
              <h3>What we discovered</h3>
              <ul className="pwt-summary-list">
                <li>Nature has expert weavers and stitchers.</li>
                <li>Threads woven over and under form cloth.</li>
                <li>Fibres can be natural or synthetic.</li>
                <li>India has many handloom and embroidery traditions.</li>
                <li>Reusing old cloth helps reduce waste.</li>
              </ul>
              <div className="pwt-fact-panel"><strong>Remember</strong><p>Every thread matters. Together, threads make strong and beautiful fabric — just as people and traditions make our shared culture rich.</p></div>
            </div>
          </div>
        )}

        <footer className="pwt-navigation">
          <button className="pwt-secondary" onClick={() => goTo(stage - 1)} disabled={stage === 0}>← Previous</button>
          <span>{completed.length} learning stops completed</span>
          {stage < stages.length - 1 ? (
            <button className="pwt-primary" onClick={() => goTo(stage + 1)}>Next stop →</button>
          ) : <span className="pwt-finish-label">Journey complete</span>}
        </footer>
      </section>
    </main>
  );
}
