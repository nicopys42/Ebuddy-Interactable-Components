import React, { useEffect, useState } from "react";
import "./CraftingWithNeedleAndThread.css";

const stages = [
  { title: "Nature's Little Tailor", type: "lesson", duration: 22 },
  { title: "A Leaf, a Twig and an Idea", type: "activity", duration: 24 },
  { title: "Stitching Around Us", type: "question", duration: 20 },
  { title: "Learn the Running Stitch", type: "lesson", duration: 28 },
  { title: "The Stitch Path Challenge", type: "game", duration: 30 },
  { title: "Joining Two Pieces of Cloth", type: "activity", duration: 25 },
  { title: "What If the Thread Breaks?", type: "question", duration: 20 },
  { title: "Learning Complete", type: "finish", duration: 0 },
];

const stitchPoints = ["A", "B", "C", "D"];
const gameSequence = ["A", "B", "C", "D"];

export default function CraftingWithNeedleAndThread() {
  const [stage, setStage] = useState(0);
  const [timeLeft, setTimeLeft] = useState(stages[0].duration);
  const [attempted, setAttempted] = useState(false);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [showFact, setShowFact] = useState(false);
  const [leafChoice, setLeafChoice] = useState("");
  const [gameStep, setGameStep] = useState(0);
  const [gameMessage, setGameMessage] = useState("");
  const [joined, setJoined] = useState(false);
  const [threadBroken, setThreadBroken] = useState(false);

  const current = stages[stage];
  const isQuestion = current.type === "question";
  const isComplete = current.type === "finish";

  useEffect(() => {
    setTimeLeft(stages[stage].duration);
    setAttempted(false);
    setAnswer("");
    setFeedback("");
    setShowFact(false);
    setLeafChoice("");
    setGameStep(0);
    setGameMessage("");
    setJoined(false);
    setThreadBroken(false);
  }, [stage]);

  useEffect(() => {
    if (isComplete || (isQuestion && !attempted)) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          clearInterval(timer);
          setStage((currentStage) =>
            Math.min(currentStage + 1, stages.length - 1),
          );
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, attempted, isQuestion, isComplete]);

  const goNext = () => {
    setStage((previous) => Math.min(previous + 1, stages.length - 1));
  };

  const goPrevious = () => {
    setStage((previous) => Math.max(previous - 1, 0));
  };

  const restart = () => {
    setStage(0);
  };

  const submitAnswer = (value, correctMessage, incorrectMessage) => {
    setAnswer(value);
    setAttempted(true);
    setFeedback(correctMessage || incorrectMessage);
  };

  const chooseGamePoint = (point) => {
    if (point !== gameSequence[gameStep]) {
      setGameMessage("Try the next point in the running-stitch path.");
      return;
    }

    const nextStep = gameStep + 1;
    setGameStep(nextStep);

    if (nextStep === gameSequence.length) {
      setGameMessage("Wonderful! You completed the running-stitch path.");
      setAttempted(true);
    } else {
      setGameMessage(
        `Point ${point} completed. Find point ${gameSequence[nextStep]}.`,
      );
    }
  };

  const answerQuestion = (value, correct) => {
    setAnswer(value);
    setAttempted(true);
    setFeedback(
      correct
        ? "That's right! You have understood the idea."
        : "Good attempt! Read the explanation and continue learning.",
    );
  };

  return (
    <main className="needle-lesson">
      <header className="needle-hero">
        <div className="needle-hero-copy">
          <span className="needle-eyebrow">CHAPTER 8 · DISCOVERY 05</span>
          <h1>Crafting with Needle and Thread</h1>
          <p>
            Discover how a tiny bird stitches leaves and learn how a running
            stitch can join pieces of cloth.
          </p>
        </div>
        <div className="needle-hero-art" aria-hidden="true">
          <div className="hero-leaf hero-leaf-one" />
          <div className="hero-leaf hero-leaf-two" />
          <div className="hero-thread" />
          <div className="hero-needle" />
        </div>
      </header>

      <section className="needle-progress-panel">
        <div className="needle-progress-top">
          <span>YOUR STITCHING JOURNEY</span>
          <strong>
            {stage + 1} / {stages.length}
          </strong>
        </div>
        <div className="needle-progress-track">
          <div style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
        </div>
        <div className="needle-stage-row">
          {stages.map((item, index) => (
            <span
              key={item.title}
              className={`${index === stage ? "active" : ""} ${index < stage ? "done" : ""}`}
              title={item.title}
            />
          ))}
        </div>
      </section>

      <section className="needle-stage-heading">
        <div>
          <span className="needle-eyebrow">
            STAGE {String(stage + 1).padStart(2, "0")}
          </span>
          <h2>{current.title}</h2>
        </div>
        {!isComplete && (
          <div
            className={`needle-timer ${isQuestion && !attempted ? "paused" : ""}`}
          >
            <span>
              {isQuestion && !attempted ? "TIMER PAUSED" : "TIME LEFT"}
            </span>
            <strong>{isQuestion && !attempted ? "—" : `${timeLeft}s`}</strong>
          </div>
        )}
      </section>

      {stage === 0 && (
        <section className="needle-scene">
          <div className="tailorbird-scene">
            <div className="bird-branch" />
            <div className="bird-leaf">
              <span className="leaf-vein" />
              <span className="leaf-seam" />
              <span className="leaf-hole hole-one" />
              <span className="leaf-hole hole-two" />
              <span className="leaf-hole hole-three" />
            </div>
            <div className="tailorbird">
              <span className="bird-body" />
              <span className="bird-head" />
              <span className="bird-beak" />
              <span className="bird-wing" />
              <span className="bird-tail" />
            </div>
            <div className="bird-thread" />
            <div className="bird-caption">A LEAF BECOMES A NEST</div>
          </div>
          <div className="needle-copy">
            <span className="needle-card-label">MEET THE TAILORBIRD</span>
            <h3>A bird that stitches its own nest</h3>
            <p>
              The tailorbird is a tiny green bird. It sews the edges of a big
              leaf together using plant fibres or spider silk.
            </p>
            <p>
              It pokes holes along the edge of the leaf and pulls the thread
              through its beak, just like a tailor sewing cloth with a needle
              and thread.
            </p>
            <p>
              It pads the green leaf sleeve to make a soft and safe nest to lay
              its eggs and raise its babies.
            </p>
            <button
              className="needle-secondary-btn"
              onClick={() => setShowFact(!showFact)}
            >
              {showFact ? "Close discovery" : "Discover how it stitches"}
            </button>
            {showFact && (
              <div className="needle-fact-pop">
                <strong>Nature's stitching method</strong>
                <p>
                  The tailorbird uses its beak to make holes and pull plant
                  fibres or spider silk through the leaf edges.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="needle-scene">
          <div className="leaf-craft-scene">
            <div className={`craft-leaf ${leafChoice ? "craft-folded" : ""}`}>
              <span />
              <span />
              <span />
            </div>
            <div className="craft-twigs">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="craft-plate" />
            <div className="craft-caption">LEAF + SMALL TWIGS</div>
          </div>
          <div className="needle-copy">
            <span className="needle-card-label">TEXTBOOK ACTIVITY 5</span>
            <h3>Make a plate or a spoon</h3>
            <p>
              Collect fresh leaves of palash, teak, jackfruit or similar broad
              leaves. If leaves are not available, use paper.
            </p>
            <p>
              Collect small twigs, like toothpicks. Use the leaves or paper and
              the twigs to pin them together to create a plate or a spoon.
            </p>
            <div className="needle-choice-list">
              <button
                className={leafChoice === "plate" ? "selected" : ""}
                onClick={() => setLeafChoice("plate")}
              >
                Make a leaf plate
              </button>
              <button
                className={leafChoice === "spoon" ? "selected" : ""}
                onClick={() => setLeafChoice("spoon")}
              >
                Make a leaf spoon
              </button>
            </div>
            {leafChoice && (
              <div className="needle-feedback success">
                Your {leafChoice} design is ready. The activity uses leaves or
                paper and small twigs.
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="needle-question-card">
          <span className="needle-card-label">
            LOOK AROUND YOU · TEXTBOOK ACTIVITY 6
          </span>
          <h3>Where can you find stitching?</h3>
          <p>
            Look at your shirt or school bag. Can you find where the pieces have
            been stitched together?
          </p>
          <div className="stitch-observation-art">
            <div className="shirt-art">
              <span />
              <i />
            </div>
            <div className="bag-art">
              <span />
              <i />
            </div>
          </div>
          <div className="needle-options">
            {[
              ["seams", "Where pieces of cloth are joined"],
              ["print", "Only in printed designs"],
              ["buttons", "Only on buttons"],
            ].map(([value, label]) => (
              <button
                key={value}
                className={answer === value ? "selected" : ""}
                onClick={() => answerQuestion(value, value === "seams")}
              >
                {label}
              </button>
            ))}
          </div>
          {feedback && <div className="needle-feedback">{feedback}</div>}
          <p className="needle-pause-note">
            The timer is paused. Choose an answer to continue.
          </p>
        </section>
      )}

      {stage === 3 && (
        <section className="needle-scene">
          <div className="running-stitch-scene">
            <div className="fabric-panel">
              <div className="stitch-route">
                <span className="route-point point-a">A</span>
                <span className="route-point point-b">B</span>
                <span className="route-point point-c">C</span>
                <span className="route-point point-d">D</span>
                <div className="route-thread" />
              </div>
              <div className="fabric-caption">UP · DOWN · UP · DOWN</div>
            </div>
            <div className="needle-animation" />
          </div>
          <div className="needle-copy">
            <span className="needle-card-label">TEXTBOOK ACTIVITY 7</span>
            <h3>Learn the basic running stitch</h3>
            <ol className="needle-steps">
              <li>
                Take a piece of thread through a needle. Tie a knot at one end.
              </li>
              <li>
                Start from the back of the cloth. Bring the needle up at Point
                A.
              </li>
              <li>Push the needle down at Point B.</li>
              <li>Bring it up at Point C, then down at Point D.</li>
              <li>Keep going — up, down, up, down — in a straight line.</li>
            </ol>
            <div className="needle-fact-pop">
              <strong>What is it called?</strong>
              <p>
                This stitch is called a <b>running stitch</b>.
              </p>
            </div>
          </div>
        </section>
      )}

      {stage === 4 && (
        <section className="needle-game">
          <div className="needle-game-intro">
            <span className="needle-card-label">INTERACTIVE GAME</span>
            <h3>Guide the needle along the stitch path</h3>
            <p>
              Choose the points in the correct order to complete the running
              stitch.
            </p>
          </div>
          <div className="game-fabric">
            <div className="game-thread-line">
              {gameSequence.map((point, index) => (
                <button
                  key={point}
                  className={`game-point ${index < gameStep ? "stitched" : ""} ${index === gameStep ? "next-point" : ""}`}
                  onClick={() => chooseGamePoint(point)}
                  disabled={
                    gameStep === gameSequence.length || index < gameStep
                  }
                >
                  {point}
                </button>
              ))}
            </div>
            <div className="game-needle" />
            <div className="game-progress">
              <span>{gameStep} of 4 points completed</span>
              <div>
                <i style={{ width: `${(gameStep / 4) * 100}%` }} />
              </div>
            </div>
          </div>
          {gameMessage && (
            <div
              className={`needle-feedback ${gameStep === 4 ? "success" : ""}`}
            >
              {gameMessage}
            </div>
          )}
          <div className="needle-game-bottom">
            <p>Remember: A → B → C → D</p>
            <button
              className="needle-secondary-btn"
              onClick={() => {
                setGameStep(0);
                setGameMessage("");
                setAttempted(false);
              }}
            >
              Try again
            </button>
          </div>
        </section>
      )}

      {stage === 5 && (
        <section className="needle-scene">
          <div className="joining-scene">
            <div
              className={`cloth-piece cloth-one ${joined ? "joined-left" : ""}`}
            />
            <div
              className={`cloth-piece cloth-two ${joined ? "joined-right" : ""}`}
            />
            <div className={`joining-seam ${joined ? "seam-complete" : ""}`} />
            <div className="joining-caption">
              {joined ? "TWO PIECES JOINED" : "TWO SEPARATE CLOTH PIECES"}
            </div>
          </div>
          <div className="needle-copy">
            <span className="needle-card-label">TEXTBOOK ACTIVITY 8</span>
            <h3>Stitching clothes together</h3>
            <p>
              Collect small cloth pieces left over at a tailor's shop or pieces
              of old cloth.
            </p>
            <ol className="needle-steps">
              <li>Lay one piece of cloth flat on the table.</li>
              <li>
                Place the second piece of cloth on top of it, slightly
                overlapping it.
              </li>
              <li>
                Use a needle and thread to do a simple running stitch to join
                them together.
              </li>
              <li>
                Add more pieces to create a table cloth, mat, coaster, cleaning
                cloth or any material of your interest.
              </li>
            </ol>
            <button
              className="needle-primary-btn"
              onClick={() => setJoined(!joined)}
            >
              {joined
                ? "Separate the cloth pieces"
                : "Join the two cloth pieces"}
            </button>
            {joined && (
              <div className="needle-feedback success">
                The two cloth pieces are now shown joined by a running stitch.
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 6 && (
        <section className="needle-question-card">
          <span className="needle-card-label">THINK AND REFLECT</span>
          <h3>What happens if one thread breaks?</h3>
          <p>
            If one thread breaks in your stitching, what do you think will
            happen to the rest of the stitches?
          </p>
          <div className={`broken-thread-art ${threadBroken ? "broken" : ""}`}>
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <button
            className="needle-secondary-btn"
            onClick={() => setThreadBroken(!threadBroken)}
          >
            {threadBroken
              ? "Show the unbroken thread"
              : "See what happens when it breaks"}
          </button>
          <div className="needle-options">
            {[
              [
                "stay",
                "The other stitches may remain, but the joined part can become loose.",
              ],
              ["vanish", "All the stitches disappear immediately."],
              ["stronger", "The cloth becomes stronger."],
            ].map(([value, label]) => (
              <button
                key={value}
                className={answer === value ? "selected" : ""}
                onClick={() => answerQuestion(value, value === "stay")}
              >
                {label}
              </button>
            ))}
          </div>
          {feedback && <div className="needle-feedback">{feedback}</div>}
          <p className="needle-pause-note">
            The timer is paused until you attempt the question.
          </p>
        </section>
      )}

      {stage === 7 && (
        <section className="needle-finish">
          <div className="finish-embroidery">
            <div className="finish-flower">
              <i />
              <i />
              <i />
              <i />
              <i />
              <b />
            </div>
            <div className="finish-thread-loop" />
          </div>
          <span className="needle-eyebrow">DISCOVERY COMPLETE</span>
          <h2>You have learned the art of stitching!</h2>
          <p>
            You explored the tailorbird's nest, leaf craft, running stitch and
            joining pieces of cloth.
          </p>
          <button className="needle-primary-btn" onClick={restart}>
            Explore again
          </button>
        </section>
      )}

      {!isComplete && (
        <footer className="needle-navigation">
          <button onClick={goPrevious} disabled={stage === 0}>
            ← Previous
          </button>
          <span>
            {isQuestion && !attempted
              ? "Answer to resume the journey"
              : "Guided learning in progress"}
          </span>
          <button onClick={goNext}>Next stage →</button>
        </footer>
      )}

      <section className="needle-safety">
        <strong>Needle safety</strong>
        <p>
          Stitching with a needle and thread must be done carefully. Do not play
          with needles. Handle them with caution and follow the teacher's
          instructions.
        </p>
      </section>
    </main>
  );
}
