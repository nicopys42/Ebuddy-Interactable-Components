import React, { useState } from "react";
import "./ChewRight.css";

const teeth = [
  {
    id: "incisors",
    name: "Incisors",
    icon: "🦷",
    position: "Front teeth",
    action: "CUT",
    description:
      "Incisors are the sharp front teeth. They help us bite and cut food into smaller pieces.",
    example: "Try biting a piece of an apple!",
    color: "coral",
  },
  {
    id: "canines",
    name: "Canines",
    icon: "🐺",
    position: "Beside incisors",
    action: "TEAR",
    description: "Canines are pointed teeth that help us tear food.",
    example: "They help tear foods into smaller pieces.",
    color: "amber",
  },
  {
    id: "premolars",
    name: "Premolars",
    icon: "🦷",
    position: "Behind canines",
    action: "CRUSH",
    description: "Premolars help crush food before it is ground further.",
    example: "They press and break food into smaller pieces.",
    color: "mint",
  },
  {
    id: "molars",
    name: "Molars",
    icon: "⚙️",
    position: "Back teeth",
    action: "GRIND",
    description:
      "Molars have broad surfaces that help grind food into a soft mush.",
    example: "They help us chew food thoroughly.",
    color: "violet",
  },
];

const oralChoices = [
  { id: "brush", label: "Brush teeth regularly", icon: "🪥", good: true },
  { id: "rinse", label: "Rinse after eating", icon: "💧", good: true },
  { id: "sweets", label: "Eat sweets frequently", icon: "🍭", good: false },
  {
    id: "dentist",
    label: "Visit a dentist for toothache",
    icon: "🧑‍⚕️",
    good: true,
  },
  { id: "ignore", label: "Ignore a painful tooth", icon: "😬", good: false },
];

const safeActions = [
  { id: "small", label: "Take small mouthfuls", icon: "🥄", safe: true },
  { id: "slow", label: "Eat slowly and chew well", icon: "🐢", safe: true },
  {
    id: "talk",
    label: "Talk with food in your mouth",
    icon: "🗣️",
    safe: false,
  },
  { id: "gulp", label: "Gulp food without chewing", icon: "⚡", safe: false },
  {
    id: "laugh",
    label: "Laugh with food in your mouth",
    icon: "😂",
    safe: false,
  },
];

export default function ChewRight() {
  const [activeTooth, setActiveTooth] = useState("incisors");
  const [chewLevel, setChewLevel] = useState(0);
  const [activityOpen, setActivityOpen] = useState(false);
  const [factOpen, setFactOpen] = useState(false);
  const [activityNotes, setActivityNotes] = useState("");
  const [activitySaved, setActivitySaved] = useState(false);
  const [oralSelected, setOralSelected] = useState([]);
  const [oralChecked, setOralChecked] = useState(false);
  const [safeSelected, setSafeSelected] = useState([]);
  const [safeChecked, setSafeChecked] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const tooth = teeth.find((item) => item.id === activeTooth);

  const toggleChoice = (id, selected, setter, checkedSetter) => {
    setter((old) =>
      old.includes(id) ? old.filter((item) => item !== id) : [...old, id],
    );
    checkedSetter(false);
  };

  const oralCorrect =
    oralChoices
      .filter((item) => item.good)
      .every((item) => oralSelected.includes(item.id)) &&
    oralChoices
      .filter((item) => !item.good)
      .every((item) => !oralSelected.includes(item.id));

  const safeCorrect =
    safeActions
      .filter((item) => item.safe)
      .every((item) => safeSelected.includes(item.id)) &&
    safeActions
      .filter((item) => !item.safe)
      .every((item) => !safeSelected.includes(item.id));

  const quiz = [
    {
      question: "Which teeth help us cut food?",
      options: ["Canines", "Incisors", "Molars"],
      answer: "Incisors",
      why: "Incisors are the front teeth used for cutting and biting.",
    },
    {
      question: "Which teeth help us grind food?",
      options: ["Molars", "Canines", "Incisors"],
      answer: "Molars",
      why: "Molars have broad surfaces that help grind food.",
    },
    {
      question: "What does saliva do?",
      options: [
        "Makes food harder",
        "Helps in digestion",
        "Stops us from chewing",
      ],
      answer: "Helps in digestion",
      why: "Chewing releases saliva, which helps in digestion.",
    },
    {
      question: "What is a good way to avoid choking?",
      options: [
        "Eat quickly",
        "Talk while chewing",
        "Take small bites and chew properly",
      ],
      answer: "Take small bites and chew properly",
      why: "Eating slowly, taking smaller mouthfuls and chewing properly helps reduce the risk of choking.",
    },
    {
      question: "What should you do if a tooth aches?",
      options: ["Ignore it", "Visit a dentist", "Eat more sweets"],
      answer: "Visit a dentist",
      why: "A dentist can check tooth pain and treat problems such as cavities.",
    },
  ];

  const quizScore = quiz.filter(
    (item, index) => quizAnswers[index] === item.answer,
  ).length;

  return (
    <div className="chew-lab">
      {/* HERO */}
      <section className="chew-hero">
        <div className="chew-hero-copy">
          <span className="chew-kicker">
            MOUTH MISSION · DIGESTION ADVENTURE
          </span>
          <h2>Ready, set… chew!</h2>
          <p>
            Every bite begins an amazing journey. Discover how your teeth,
            tongue and saliva work together to help you enjoy and digest food.
          </p>
          <div className="chew-hero-tags">
            <span>🦷 Tooth detectives</span>
            <span>💧 Saliva science</span>
            <span>🧠 Healthy habits</span>
          </div>
        </div>
        <div className="chew-hero-art">
          <div className="chew-orbit orbit-one" />
          <div className="chew-orbit orbit-two" />
          <div className="chew-hero-tooth">🦷</div>
          <div className="chew-hero-food">🍎</div>
          <div className="chew-hero-drop">💧</div>
          <span className="chew-star star-one">✦</span>
          <span className="chew-star star-two">✧</span>
          <span className="chew-star star-three">✳</span>
          <div className="chew-hero-caption">
            Your mouth is a tiny food-processing team!
          </div>
        </div>
      </section>

      {/* TOP POPUP BUTTONS */}
      <section className="chew-top-tools">
        <div>
          <span className="chew-kicker">TEXTBOOK EXTRAS</span>
          <h3>Explore and investigate!</h3>
        </div>
        <div className="chew-top-buttons">
          <button onClick={() => setActivityOpen(true)}>
            <span>🍎</span> Activity 5
          </button>
          <button onClick={() => setFactOpen(true)}>
            <span>🥣</span> Do you know?
          </button>
        </div>
      </section>

      {/* ACTIVITY POPUP */}
      {activityOpen && (
        <div
          className="chew-modal-backdrop"
          onClick={() => setActivityOpen(false)}
        >
          <section
            className="chew-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="chew-modal-close"
              onClick={() => setActivityOpen(false)}
            >
              ×
            </button>
            <span className="chew-modal-icon">🍎</span>
            <span className="chew-kicker">TEXTBOOK ACTIVITY 5</span>
            <h3>Become a chewing detective!</h3>
            <p>
              When you eat, try chewing each item properly until it breaks down
              into smaller pieces and then into mush. Which teeth did you use to
              cut and chew?
            </p>
            <div className="chew-activity-steps">
              <div>
                <span>1</span>
                <strong>Choose a food</strong>
                <small>Try a small bite of a suitable food.</small>
              </div>
              <div>
                <span>2</span>
                <strong>Chew slowly</strong>
                <small>Notice how the food changes.</small>
              </div>
              <div>
                <span>3</span>
                <strong>Identify your teeth</strong>
                <small>Did you bite, tear, crush or grind?</small>
              </div>
            </div>
            <label className="chew-field-label">What did you observe?</label>
            <textarea
              value={activityNotes}
              onChange={(event) => {
                setActivityNotes(event.target.value);
                setActivitySaved(false);
              }}
              placeholder="I used my front teeth to... Then I used..."
              rows={3}
            />
            <button
              className="chew-primary-button"
              disabled={!activityNotes.trim()}
              onClick={() => setActivitySaved(true)}
            >
              Save my observation
            </button>
            {activitySaved && (
              <div className="chew-modal-success">
                ✓ Observation saved! You are a chewing detective.
              </div>
            )}
            <p className="chew-modal-note">
              Do this with your normal meal and under adult guidance. Never put
              extra food in your mouth just for the experiment.
            </p>
          </section>
        </div>
      )}

      {/* DO YOU KNOW POPUP */}
      {factOpen && (
        <div className="chew-modal-backdrop" onClick={() => setFactOpen(false)}>
          <section
            className="chew-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="chew-modal-close"
              onClick={() => setFactOpen(false)}
            >
              ×
            </button>
            <span className="chew-modal-icon">🥣</span>
            <span className="chew-kicker">DO YOU KNOW? · FOOD TRADITIONS</span>
            <h3>Have you tried fermented rice?</h3>
            <div className="fermented-art">
              <span>🍚</span>
              <span className="fermented-arrow">→</span>
              <span>🥣</span>
              <span className="fermented-arrow">✦</span>
              <span>🦠</span>
            </div>
            <p>
              Fermented rice, called <strong>pakhala</strong>,{" "}
              <strong>kanji</strong>
              and other names, is eaten in many parts of India. The textbook
              describes it as cooling the body and containing good bacteria.
            </p>
            <div className="chew-modal-note">
              Helpful microbes are not always our enemies. Some help us make
              food and support digestion!
            </div>
          </section>
        </div>
      )}

      {/* SECTION 1: CHEWING SIMULATOR */}
      <section className="chew-section">
        <div className="chew-section-heading">
          <span className="chew-kicker">01 · THE FIRST STEP</span>
          <h3>What happens when you chew?</h3>
          <p>
            Move the chewing control and watch food change inside your mouth.
          </p>
        </div>

        <div className="chew-simulator">
          <div className="chew-sim-scene">
            <div className="mouth-glow" />
            <div className="mouth-ring ring-a" />
            <div className="mouth-ring ring-b" />
            <div className={`mouth-jaw ${chewLevel > 0 ? "jaw-active" : ""}`}>
              <div className="mouth-upper-teeth">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span key={i}>▾</span>
                ))}
              </div>
              <div className="mouth-food">
                {chewLevel < 2
                  ? "🍎"
                  : chewLevel < 4
                    ? "🍎"
                    : chewLevel < 6
                      ? "🍏"
                      : "🥣"}
              </div>
              <div className="mouth-saliva">
                {chewLevel > 1 && "💧"}
                {chewLevel > 3 && "💧"}
                {chewLevel > 5 && "✨"}
              </div>
              <div className="mouth-lower-teeth">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span key={i}>▴</span>
                ))}
              </div>
            </div>
            <div className="chew-stage-label">
              {
                [
                  "A bite of food enters your mouth",
                  "Your teeth begin breaking it down",
                  "Food becomes smaller pieces",
                  "Chewing continues…",
                  "Saliva mixes with the food",
                  "Food becomes softer",
                  "A soft mush is formed!",
                ][chewLevel]
              }
            </div>
            <div className="chew-sim-spark spark-left">✦</div>
            <div className="chew-sim-spark spark-right">✧</div>
          </div>

          <div className="chew-sim-controls">
            <div className="chew-control-heading">
              <span>CHEWING PROGRESS</span>
              <strong>{chewLevel}/6</strong>
            </div>
            <div className="chew-progress-track">
              <i style={{ width: `${(chewLevel / 6) * 100}%` }} />
            </div>
            <input
              type="range"
              min="0"
              max="6"
              value={chewLevel}
              onChange={(event) => setChewLevel(Number(event.target.value))}
              aria-label="Chewing progress"
            />
            <div className="chew-control-actions">
              <button onClick={() => setChewLevel(0)}>↻ Reset</button>
              <button
                onClick={() => setChewLevel((old) => Math.min(6, old + 1))}
                disabled={chewLevel === 6}
              >
                Chew again →
              </button>
            </div>
            <div className="chew-science-note">
              <span>💧</span>
              <p>
                <strong>Meet saliva!</strong> Chewing releases saliva. It mixes
                with food and helps in digestion.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: TOOTH EXPLORER */}
      <section className="chew-section tooth-section">
        <div className="chew-section-heading">
          <span className="chew-kicker">02 · MEET YOUR TEAM</span>
          <h3>Four types of teeth, four special jobs!</h3>
          <p>Select a tooth to discover what it does.</p>
        </div>

        <div className="tooth-explorer">
          <div className="tooth-visual">
            <div className="tooth-face">😁</div>
            <div className="tooth-label label-incisors">Incisors</div>
            <div className="tooth-label label-canines">Canines</div>
            <div className="tooth-label label-premolars">Premolars</div>
            <div className="tooth-label label-molars">Molars</div>
            <div className="tooth-orbit" />
          </div>

          <div className="tooth-info">
            <div className="tooth-tabs">
              {teeth.map((item) => (
                <button
                  key={item.id}
                  className={
                    activeTooth === item.id ? `selected ${item.color}` : ""
                  }
                  onClick={() => setActiveTooth(item.id)}
                >
                  <span>{item.icon}</span>
                  {item.name}
                </button>
              ))}
            </div>
            <div className={`tooth-detail detail-${tooth.color}`}>
              <span className="tooth-detail-icon">{tooth.icon}</span>
              <small>{tooth.position}</small>
              <h4>{tooth.name}</h4>
              <div className="tooth-action">{tooth.action}</div>
              <p>{tooth.description}</p>
              <div className="tooth-example">💡 {tooth.example}</div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: ORAL HYGIENE GAME */}
      <section className="chew-section hygiene-section">
        <div className="chew-section-heading">
          <span className="chew-kicker">03 · HEALTHY SMILE CHALLENGE</span>
          <h3>Protect your pearly whites!</h3>
          <p>Choose all the habits that help keep your teeth healthy.</p>
        </div>
        <div className="hygiene-game">
          <div className="hygiene-character">😁</div>
          <div className="hygiene-options">
            {oralChoices.map((item) => (
              <button
                key={item.id}
                className={oralSelected.includes(item.id) ? "picked" : ""}
                onClick={() =>
                  toggleChoice(
                    item.id,
                    oralSelected,
                    setOralSelected,
                    setOralChecked,
                  )
                }
              >
                <span>{item.icon}</span>
                {item.label}
                <i>{oralSelected.includes(item.id) ? "✓" : "+"}</i>
              </button>
            ))}
          </div>
          <button
            className="chew-primary-button"
            onClick={() => setOralChecked(true)}
          >
            Check my healthy habits →
          </button>
          {oralChecked && (
            <div
              className={`chew-game-feedback ${oralCorrect ? "correct" : "try-again"}`}
            >
              <strong>
                {oralCorrect
                  ? "🌟 Healthy smile unlocked!"
                  : "🦷 Keep learning!"}
              </strong>
              <p>
                {oralCorrect
                  ? "Great choices! Brush regularly, rinse after eating, eat fewer sweets and visit a dentist if a tooth aches."
                  : "Remember the dentist's advice: brush regularly, rinse after eating, eat fewer sweets and seek dental care for toothache. Try again!"}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: CHOKING SAFETY */}
      <section className="chew-section safety-section">
        <div className="chew-section-heading">
          <span className="chew-kicker">04 · SAFE EATING MISSION</span>
          <h3>Slow down, little explorer!</h3>
          <p>Choose the actions that help you eat safely.</p>
        </div>
        <div className="safety-scene">
          <div className="safety-plate">🍽️</div>
          <div className="safety-copy">
            <h4>Amma's dinner-time reminder</h4>
            <p>
              Do not gulp down your food. Chew properly and enjoy every bite!
            </p>
          </div>
        </div>
        <div className="safety-options">
          {safeActions.map((item) => (
            <button
              key={item.id}
              className={safeSelected.includes(item.id) ? "picked" : ""}
              onClick={() =>
                toggleChoice(
                  item.id,
                  safeSelected,
                  setSafeSelected,
                  setSafeChecked,
                )
              }
            >
              <span>{item.icon}</span>
              {item.label}
              <i>{safeSelected.includes(item.id) ? "✓" : "+"}</i>
            </button>
          ))}
        </div>
        <button
          className="chew-primary-button"
          onClick={() => setSafeChecked(true)}
        >
          Check my safe-eating choices →
        </button>
        {safeChecked && (
          <div
            className={`chew-game-feedback ${safeCorrect ? "correct" : "try-again"}`}
          >
            <strong>
              {safeCorrect ? "🎉 Safe eating champion!" : "Try once more!"}
            </strong>
            <p>
              {safeCorrect
                ? "Excellent! Take small mouthfuls, chew properly, eat slowly and avoid talking or laughing with food in your mouth."
                : "Choose small mouthfuls and slow chewing. Avoid talking, laughing or gulping while eating."}
            </p>
          </div>
        )}
      </section>

      {/* SECTION 5: FINAL QUIZ */}
      <section className="chew-quiz">
        <span className="chew-kicker">FINAL MISSION · TEST YOUR KNOWLEDGE</span>
        <h3>The Great Chewing Quiz!</h3>
        <p>Answer all five questions to complete your Mouth Mission.</p>

        {quiz.map((item, index) => (
          <div className="chew-quiz-question" key={index}>
            <strong>
              {index + 1}. {item.question}
            </strong>
            <div className="chew-quiz-options">
              {item.options.map((option) => (
                <button
                  key={option}
                  className={quizAnswers[index] === option ? "chosen" : ""}
                  onClick={() => {
                    setQuizAnswers((old) => ({ ...old, [index]: option }));
                    setQuizSubmitted(false);
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
            {quizSubmitted && (
              <div
                className={`chew-quiz-explain ${quizAnswers[index] === item.answer ? "right" : "wrong"}`}
              >
                {quizAnswers[index] === item.answer
                  ? "✓ Correct! "
                  : `Answer: ${item.answer}. `}
                {item.why}
              </div>
            )}
          </div>
        ))}

        <div className="chew-quiz-footer">
          <button
            onClick={() => {
              setQuizAnswers({});
              setQuizSubmitted(false);
            }}
          >
            ↻ Reset quiz
          </button>
          <button
            className="chew-primary-button"
            disabled={Object.keys(quizAnswers).length !== quiz.length}
            onClick={() => setQuizSubmitted(true)}
          >
            Submit answers →
          </button>
        </div>

        {quizSubmitted && (
          <div className="chew-quiz-result">
            <span>{quizScore === 5 ? "🏆" : "⭐"}</span>
            <strong>You scored {quizScore} out of 5!</strong>
            <p>
              {quizScore === 5
                ? "Amazing! Your Mouth Mission is complete."
                : "Review the explanations and try again to earn a perfect score."}
            </p>
          </div>
        )}
      </section>

      {/* FINAL TAKEAWAY */}
      <section className="chew-takeaway">
        <span className="chew-takeaway-icon">🦷</span>
        <div>
          <span className="chew-kicker">YOUR FINAL DISCOVERY</span>
          <h3>Chew well, smile bright, stay healthy!</h3>
          <p>
            Different teeth cut, tear, crush and grind food. Chewing releases
            saliva that helps digestion. Brush regularly, rinse after eating,
            eat fewer sweets, and eat slowly with small mouthfuls. Helpful
            microbes can also help us make food and digest it.
          </p>
        </div>
      </section>

      <footer className="chew-footer">
        MOUTH MISSION · DIGESTION ADVENTURE
        <strong>Every bite has a little science behind it! ✦</strong>
      </footer>
    </div>
  );
}
