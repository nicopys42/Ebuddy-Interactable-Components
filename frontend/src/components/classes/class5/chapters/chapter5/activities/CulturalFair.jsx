import React, { useState } from "react";
import "./CulturalFair.css";

const states = [
  {
    name: "Maharashtra",
    language: "Marathi",
    dress: "Nauvari saree, pheta",
    food: "Puran poli",
    festival: "Ganeshotsav",
    dance: "Lavani",
    music: "Powada",
    fact: "Maharashtra has a rich tradition of folk theatre, music and dance.",
    colour: "saffron",
    image: "/images/cultural-fair/maharashtra.png",
  },
  {
    name: "Rajasthan",
    language: "Rajasthani languages",
    dress: "Ghagra, odhni and colourful turbans",
    food: "Dal baati churma",
    festival: "Gangaur",
    dance: "Ghoomar",
    music: "Folk music",
    fact: "Rajasthan is known for colourful clothing, folk music and desert traditions.",
    colour: "pink",
    image: "/images/cultural-fair/rajasthan.png",
  },
  {
    name: "Kerala",
    language: "Malayalam",
    dress: "Kasavu saree and mundu",
    food: "Appam",
    festival: "Onam",
    dance: "Kathakali",
    music: "Traditional percussion music",
    fact: "Onam is a major harvest festival celebrated in Kerala.",
    colour: "green",
    image: "/images/cultural-fair/kerala.png",
  },
  {
    name: "Punjab",
    language: "Punjabi",
    dress: "Salwar kameez and turban",
    food: "Makki di roti and sarson da saag",
    festival: "Baisakhi",
    dance: "Bhangra and Giddha",
    music: "Punjabi folk music",
    fact: "Bhangra and Giddha are energetic folk dances of Punjab.",
    colour: "blue",
    image: "/images/cultural-fair/punjab.png",
  },
  {
    name: "West Bengal",
    language: "Bengali",
    dress: "Traditional Bengali saree and dhoti",
    food: "Rice and fish preparations",
    festival: "Durga Puja",
    dance: "Chhau",
    music: "Baul music",
    fact: "Durga Puja is an important festival celebrated with art and community events.",
    colour: "red",
    image: "/images/cultural-fair/west-bengal.png",
  },
  {
    name: "Tamil Nadu",
    language: "Tamil",
    dress: "Traditional saree and veshti",
    food: "Idli and dosa",
    festival: "Pongal",
    dance: "Bharatanatyam",
    music: "Carnatic music",
    fact: "Bharatanatyam is a classical dance form associated with Tamil Nadu.",
    colour: "gold",
    image: "/images/cultural-fair/tamil-nadu.png",
  },
];

const questions = [
  {
    question: "Which state is associated with the dance form Lavani?",
    options: ["Kerala", "Maharashtra", "Punjab"],
    answer: "Maharashtra",
    reason: "Lavani is a well-known folk dance form of Maharashtra.",
  },
  {
    question: "Onam is a major festival of which state?",
    options: ["Kerala", "Rajasthan", "West Bengal"],
    answer: "Kerala",
    reason: "Onam is a major harvest festival celebrated in Kerala.",
  },
  {
    question: "Which dance is associated with Punjab?",
    options: ["Bharatanatyam", "Bhangra", "Ghoomar"],
    answer: "Bhangra",
    reason: "Bhangra is a lively folk dance of Punjab.",
  },
  {
    question: "Which language is associated with Tamil Nadu?",
    options: ["Bengali", "Malayalam", "Tamil"],
    answer: "Tamil",
    reason: "Tamil is the language associated with Tamil Nadu.",
  },
  {
    question: "What do we learn by visiting different state booths?",
    options: [
      "Every state is exactly the same",
      "Each state has unique features and shared values",
      "Only food is important",
    ],
    answer: "Each state has unique features and shared values",
    reason:
      "The cultural fair helps us discover both regional uniqueness and common values.",
  },
];

const missions = [
  "Visit at least three state booths.",
  "Discover one traditional food.",
  "Find a festival celebrated in another state.",
  "Discover a dance or music form.",
  "Identify one similarity between two states.",
];

function FairDecor() {
  return (
    <>
      <div className="cf-bunting">
        {Array.from({ length: 13 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="cf-fair-lights">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </>
  );
}

function BoothArtwork({ state, compact = false }) {
  return (
    <div className={`cf-character-art ${compact ? "compact" : ""}`}>
      <img
        src={state.image}
        alt={`Traditional clothing of ${state.name}`}
        className="cf-character-image"
        loading="lazy"
      />
    </div>
  );
}

function CulturalCard({ label, value, index }) {
  return (
    <div className="cf-cultural-card" style={{ "--card-index": index }}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function CulturalFair() {
  const [activeState, setActiveState] = useState(0);
  const [visited, setVisited] = useState([]);
  const [missionsDone, setMissionsDone] = useState([]);
  const [gameAnswers, setGameAnswers] = useState({});
  const [gameSubmitted, setGameSubmitted] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [reflection, setReflection] = useState("");
  const [fairStarted, setFairStarted] = useState(false);
  const [showPassport, setShowPassport] = useState(false);

  const current = states[activeState];
  const score = questions.filter((q, i) => gameAnswers[i] === q.answer).length;

  const visitBooth = (index) => {
    setActiveState(index);
    setVisited((previous) =>
      previous.includes(index) ? previous : [...previous, index],
    );
  };

  const toggleMission = (index) => {
    setMissionsDone((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index],
    );
  };

  const nextQuestion = () => {
    if (activeQuestion < questions.length - 1) {
      setActiveQuestion((previous) => previous + 1);
    } else {
      setGameSubmitted(true);
    }
  };

  const restart = () => {
    setActiveState(0);
    setVisited([]);
    setMissionsDone([]);
    setGameAnswers({});
    setGameSubmitted(false);
    setActiveQuestion(0);
    setReflection("");
    setFairStarted(false);
    setShowPassport(false);
  };

  return (
    <main className="cf-lesson">
      <header className="cf-header">
        <div>
          <span className="cf-eyebrow">CLASS 5 · OUR VIBRANT COUNTRY</span>
          <h1>Cultural Fair</h1>
          <p>Celebrating Unity in Diversity</p>
        </div>
        <button
          className="cf-passport-button"
          onClick={() => setShowPassport(!showPassport)}
        >
          <span className="cf-passport-icon">✦</span>
          My Fair Passport
          <b>
            {visited.length}/{states.length}
          </b>
        </button>
      </header>

      {showPassport && (
        <div className="cf-passport-panel">
          <div className="cf-passport-heading">
            <div>
              <span className="cf-eyebrow">CULTURAL EXPLORER</span>
              <h3>My Fair Passport</h3>
            </div>
            <button onClick={() => setShowPassport(false)}>×</button>
          </div>
          <p>Every booth you visit adds a stamp to your passport.</p>
          <div className="cf-passport-stamps">
            {states.map((state, i) => (
              <div
                className={visited.includes(i) ? "stamped" : ""}
                key={state.name}
              >
                <span>{visited.includes(i) ? "✓" : "·"}</span>
                <small>{state.name}</small>
              </div>
            ))}
          </div>
          <strong>
            {visited.length} of {states.length} booths visited
          </strong>
        </div>
      )}

      <section className="cf-fairground">
        <FairDecor />
        <div className="cf-fairground-heading">
          <span>WELCOME, YOUNG EXPLORERS!</span>
          <h2>India's Cultural Fair</h2>
          <p>Walk around. Explore. Discover. Celebrate!</p>
        </div>

        <div className="cf-fair-scene">
          <div className="cf-fair-cloud cloud-one" />
          <div className="cf-fair-cloud cloud-two" />
          <div className="cf-fair-sun" />
          <div className="cf-fairground-banner">
            <span>ONE INDIA</span>
            <i />
            <span>MANY CULTURES</span>
          </div>

          <div className="cf-fair-booths">
            {states.map((state, i) => (
              <button
                key={state.name}
                className={`cf-mini-booth booth-${i} ${activeState === i ? "active" : ""} ${visited.includes(i) ? "visited" : ""}`}
                onClick={() => {
                  visitBooth(i);
                  setFairStarted(true);
                }}
              >
                <div className={`cf-mini-canopy ${state.colour}`}>
                  <span>{state.name}</span>
                </div>
                <div className="cf-mini-booth-body">
                  <div className="cf-mini-character">
                    <img
                      src={state.image}
                      alt={`${state.name} traditional attire`}
                      loading="lazy"
                    />
                  </div>
                  <div className="cf-mini-counter" />
                </div>
                <span className="cf-booth-number">
                  {visited.includes(i) ? "✓ VISITED" : `BOOTH 0${i + 1}`}
                </span>
              </button>
            ))}
          </div>

          <div className="cf-fairground-path">
            <span>EXPLORE THE FAIR</span>
          </div>
        </div>

        {!fairStarted && (
          <div className="cf-start-overlay">
            <div className="cf-start-card">
              <div className="cf-start-star">✦</div>
              <h3>Your cultural adventure begins!</h3>
              <p>Choose any state booth to start exploring its culture.</p>
              <button
                className="cf-primary"
                onClick={() => {
                  setFairStarted(true);
                  visitBooth(0);
                }}
              >
                Enter the fair →
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="cf-section">
        <div className="cf-section-heading">
          <span className="cf-eyebrow">EXPLORE A STATE BOOTH</span>
          <h2>{current.name}</h2>
          <p>Discover the traditions and culture of this state.</p>
        </div>

        <div className="cf-state-explorer">
          <div className="cf-state-visual">
            <div className={`cf-state-canopy ${current.colour}`}>
              <span>WELCOME TO</span>
              <strong>{current.name.toUpperCase()}</strong>
            </div>
            <BoothArtwork state={current} />
            <div className="cf-state-visual-footer">
              <span>STATE CULTURE BOOTH</span>
              <span>INDIA</span>
            </div>
          </div>

          <div className="cf-state-details">
            <div className="cf-state-detail-heading">
              <span className="cf-eyebrow">DISCOVERY BOARD</span>
              <h3>What makes {current.name} special?</h3>
            </div>
            <div className="cf-cultural-grid">
              <CulturalCard
                label="LANGUAGE"
                value={current.language}
                index={0}
              />
              <CulturalCard
                label="TRADITIONAL DRESS"
                value={current.dress}
                index={1}
              />
              <CulturalCard
                label="POPULAR FOOD"
                value={current.food}
                index={2}
              />
              <CulturalCard
                label="FESTIVAL"
                value={current.festival}
                index={3}
              />
              <CulturalCard label="DANCE" value={current.dance} index={4} />
              <CulturalCard label="MUSIC" value={current.music} index={5} />
            </div>
            <div className="cf-fun-fact">
              <div className="cf-fact-icon">!</div>
              <div>
                <span>FUN FACT</span>
                <p>{current.fact}</p>
              </div>
            </div>
            <div className="cf-booth-actions">
              <span>
                {visited.includes(activeState)
                  ? "✓ Booth added to passport"
                  : "Explore this booth"}
              </span>
              <button
                className="cf-primary"
                onClick={() => {
                  setVisited((previous) =>
                    previous.includes(activeState)
                      ? previous
                      : [...previous, activeState],
                  );
                }}
              >
                Collect booth stamp
              </button>
            </div>
          </div>
        </div>

        <div className="cf-state-switcher">
          <div>
            <span className="cf-eyebrow">VISIT ANOTHER BOOTH</span>
            <h3>Where would you like to go next?</h3>
          </div>
          <div className="cf-state-buttons">
            {states.map((state, i) => (
              <button
                key={state.name}
                onClick={() => visitBooth(i)}
                className={`${activeState === i ? "selected" : ""} ${visited.includes(i) ? "visited" : ""}`}
              >
                <span>{visited.includes(i) ? "✓" : `0${i + 1}`}</span>
                {state.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="cf-section cf-textbook-activity">
        <div className="cf-section-heading">
          <span className="cf-eyebrow">TEXTBOOK CULTURAL FAIR PROJECT</span>
          <h2>Meet the people of India</h2>
          <p>
            Different traditional outfits, different regional stories, one
            shared country.
          </p>
        </div>

        <div className="cf-textbook-image-wrap">
          <img
            src="/images/cultural-fair/textbook-students.png"
            alt="Children wearing different traditional Indian outfits, from the Class 5 textbook"
          />
          <div className="cf-image-caption">
            <span>OUR MANY TRADITIONS</span>
            <strong>One beautiful family of cultures</strong>
          </div>
        </div>

        <div className="cf-group-project">
          <div>
            <span className="cf-eyebrow">LET'S ORGANISE A FAIR!</span>
            <h3>Become a cultural fair team</h3>
            <p>
              In your classroom, form groups and assign each group a different
              state.
            </p>
          </div>
          <div className="cf-project-steps">
            {[
              ["01", "Explore", "Find information about your assigned state."],
              [
                "02",
                "Prepare",
                "Make posters, cut-outs and a state presentation.",
              ],
              ["03", "Set up", "Create your own state booth."],
              ["04", "Visit", "Take turns visiting other state booths."],
            ].map(([number, title, detail]) => (
              <div key={number}>
                <span>{number}</span>
                <div>
                  <strong>{title}</strong>
                  <p>{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cf-section cf-games-section">
        <div className="cf-section-heading">
          <span className="cf-eyebrow">PLAY & LEARN</span>
          <h2>Cultural Fair Games</h2>
          <p>Let's see what you discovered!</p>
        </div>

        <div className="cf-mission-game">
          <div className="cf-game-title">
            <div className="cf-game-icon">✦</div>
            <div>
              <span className="cf-eyebrow">GAME 01 • EXPLORER MISSION</span>
              <h3>Complete your fair checklist</h3>
            </div>
            <strong>
              {missionsDone.length}/{missions.length}
            </strong>
          </div>
          <div className="cf-mission-progress">
            <span
              style={{
                width: `${(missionsDone.length / missions.length) * 100}%`,
              }}
            />
          </div>
          <div className="cf-mission-list">
            {missions.map((mission, i) => (
              <button
                key={mission}
                className={missionsDone.includes(i) ? "completed" : ""}
                onClick={() => toggleMission(i)}
              >
                <span>{missionsDone.includes(i) ? "✓" : ""}</span>
                {mission}
              </button>
            ))}
          </div>
          {missionsDone.length === missions.length && (
            <div className="cf-game-success">
              Excellent! You completed every Explorer Mission.
            </div>
          )}
        </div>

        <div className="cf-quiz-game">
          <div className="cf-game-title">
            <div className="cf-game-icon quiz-icon">?</div>
            <div>
              <span className="cf-eyebrow">GAME 02 • CULTURE QUIZ</span>
              <h3>How well do you know India?</h3>
            </div>
            <strong>
              {gameSubmitted
                ? `${score}/${questions.length}`
                : `${activeQuestion + 1}/${questions.length}`}
            </strong>
          </div>

          {!gameSubmitted ? (
            <div className="cf-question-card">
              <div className="cf-question-progress">
                {questions.map((_, i) => (
                  <span
                    key={i}
                    className={i <= activeQuestion ? "current" : ""}
                  />
                ))}
              </div>
              <span className="cf-question-label">
                QUESTION {activeQuestion + 1}
              </span>
              <h3>{questions[activeQuestion].question}</h3>
              <div className="cf-answer-options">
                {questions[activeQuestion].options.map((option) => (
                  <button
                    key={option}
                    className={
                      gameAnswers[activeQuestion] === option ? "selected" : ""
                    }
                    onClick={() =>
                      setGameAnswers((previous) => ({
                        ...previous,
                        [activeQuestion]: option,
                      }))
                    }
                  >
                    {option}
                  </button>
                ))}
              </div>
              <button
                className="cf-primary"
                disabled={!gameAnswers[activeQuestion]}
                onClick={nextQuestion}
              >
                {activeQuestion === questions.length - 1
                  ? "Finish quiz"
                  : "Next question →"}
              </button>
            </div>
          ) : (
            <div className="cf-quiz-result">
              <div className="cf-result-medal">
                <span>{score === questions.length ? "★" : "✓"}</span>
              </div>
              <span className="cf-eyebrow">QUIZ COMPLETED</span>
              <h3>
                You scored {score} out of {questions.length}
              </h3>
              <p>
                {score === questions.length
                  ? "Wonderful! You are a Cultural Explorer!"
                  : "Good effort! Explore the booths again and try once more."}
              </p>
              <div className="cf-answer-review">
                {questions.map((q, i) => (
                  <div key={q.question}>
                    <strong>
                      {i + 1}. {q.question}
                    </strong>
                    <span
                      className={
                        gameAnswers[i] === q.answer ? "correct" : "incorrect"
                      }
                    >
                      {gameAnswers[i] === q.answer
                        ? "Correct"
                        : `Correct answer: ${q.answer}`}
                    </span>
                    <p>{q.reason}</p>
                  </div>
                ))}
              </div>
              <button
                className="cf-primary"
                onClick={() => {
                  setGameAnswers({});
                  setGameSubmitted(false);
                  setActiveQuestion(0);
                }}
              >
                Play again ↻
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="cf-section cf-togetherness">
        <div className="cf-togetherness-art">
          <div className="cf-unity-sun" />
          <div className="cf-unity-rings">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="cf-unity-ground" />
          <div className="cf-unity-people">
            {Array.from({ length: 7 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
        <div className="cf-togetherness-content">
          <span className="cf-eyebrow">THE BIG DISCOVERY</span>
          <h2>
            Many cultures.
            <br />
            <em>One togetherness.</em>
          </h2>
          <p>
            Every state has unique features. But we also share values, help one
            another and live together as one country.
          </p>
          <label>What similarities or common values did you find?</label>
          <textarea
            rows={3}
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="Write your thoughts here..."
          />
        </div>
      </section>

      <section className="cf-finale">
        <div className="cf-finale-stars">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <span className="cf-eyebrow">CHAPTER 5 • COMPLETED</span>
        <h2>India's diversity is our strength!</h2>
        <p>
          Every state has a story. Every culture adds colour. Together, we make
          India vibrant.
        </p>
        <div className="cf-finale-stats">
          <div>
            <strong>{visited.length}</strong>
            <span>Booths visited</span>
          </div>
          <div>
            <strong>{missionsDone.length}</strong>
            <span>Missions completed</span>
          </div>
          <div>
            <strong>{gameSubmitted ? score : "—"}</strong>
            <span>Quiz score</span>
          </div>
        </div>
        <button className="cf-finale-button" onClick={restart}>
          Explore the fair again ↻
        </button>
      </section>
    </main>
  );
}
