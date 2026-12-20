import React, { useEffect, useState } from "react";
import "./DiscoveringSixSeasons.css";

const seasons = [
  {
    name: "Vasanta",
    english: "Spring",
    colour: "#e9a8a0",
    description: "Spring — when flowers bloom.",
    scene: "spring",
    nature: "Flowers bloom.",
    symbol: "flower",
  },
  {
    name: "Grishma",
    english: "Summer",
    colour: "#efb65d",
    description: "The weather gets hot.",
    scene: "summer",
    nature: "The weather gets hot.",
    symbol: "sun",
  },
  {
    name: "Varsha",
    english: "Monsoon",
    colour: "#719cba",
    description: "It rains.",
    scene: "monsoon",
    nature: "Rain fills the surroundings with water.",
    symbol: "rain",
  },
  {
    name: "Sharad",
    english: "Autumn",
    colour: "#d99a58",
    description: "A season that follows the rains.",
    scene: "autumn",
    nature: "Nature continues through its seasonal rhythm.",
    symbol: "leaf",
  },
  {
    name: "Hemant",
    english: "Pre-winter",
    colour: "#b9a17d",
    description: "The weather gets cooler.",
    scene: "hemant",
    nature: "The weather gets cooler.",
    symbol: "wind",
  },
  {
    name: "Shishir",
    english: "Winter",
    colour: "#91b9c9",
    description: "Winter is the cold season.",
    scene: "winter",
    nature: "Winter is part of the repeating seasonal cycle.",
    symbol: "snow",
  },
];

const stages = [
  "The seasonal cycle",
  "Meet the six seasons",
  "Nature's seasonal clues",
  "Festival match challenge",
  "Your regional season journal",
  "Knowledge check",
];

const festivalQuestions = [
  {
    festival: "Holi",
    answer: "Spring — when flowers bloom",
    clue: "Holi",
  },
  {
    festival: "Pongal and Makar Sankranti",
    answer: "Winter",
    clue: "Pongal and Makar Sankranti",
  },
  {
    festival: "Diwali",
    answer: "Autumn — after crops are harvested",
    clue: "Diwali",
  },
  {
    festival: "Baisakhi, Gudi Padwa, Vishu and Rongali Bihu",
    answer: "New year and harvest festival",
    clue: "Baisakhi, Gudi Padwa, Vishu and Rongali Bihu",
  },
];

const seasonOrder = [
  "Vasanta",
  "Grishma",
  "Varsha",
  "Sharad",
  "Hemant",
  "Shishir",
];

function DiscoveringSixSeasons() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(45);
  const [playing, setPlaying] = useState(true);
  const [activeSeason, setActiveSeason] = useState(0);
  const [festivalAnswers, setFestivalAnswers] = useState({});
  const [festivalChecked, setFestivalChecked] = useState(false);
  const [monthEntries, setMonthEntries] = useState({});
  const [observations, setObservations] = useState({
    plants: "",
    animals: "",
    weather: "",
    water: "",
    people: "",
  });
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizChecked, setQuizChecked] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;

    const timer = setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          setStage((old) => Math.min(old + 1, stages.length - 1));
          return 45;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    const wheel = setInterval(() => {
      setActiveSeason((current) => (current + 1) % seasons.length);
    }, 5000);

    return () => clearInterval(wheel);
  }, []);

  function goToStage(index) {
    setStage(Math.max(0, Math.min(index, stages.length - 1)));
    setSeconds(45);
  }

  function nextStage() {
    goToStage(stage + 1);
  }

  function previousStage() {
    goToStage(stage - 1);
  }

  function chooseFestival(index, value) {
    setFestivalAnswers((old) => ({ ...old, [index]: value }));
    setFestivalChecked(false);
  }

  const correctFestivalCount = festivalQuestions.filter(
    (item, index) => festivalAnswers[index] === item.answer,
  ).length;

  const quizQuestions = [
    {
      question: "How many seasons do we experience in India?",
      options: ["Three", "Four", "Six"],
      answer: "Six",
    },
    {
      question: "Which season is also called Varsha?",
      options: ["Winter", "Monsoon", "Spring"],
      answer: "Monsoon",
    },
    {
      question: "What is the repeating pattern of changes in nature called?",
      options: ["Seasons", "A festival", "A calendar"],
      answer: "Seasons",
    },
    {
      question: "What can ants carrying eggs to higher ground be a sign of?",
      options: ["Rain coming soon", "Winter ending", "Summer beginning"],
      answer: "Rain coming soon",
    },
  ];

  const quizScore = quizQuestions.filter(
    (question, index) => quizAnswers[index] === question.answer,
  ).length;

  return (
    <div className="six-seasons">
      <header className="ss-intro">
        <div className="ss-kicker">CHAPTER 9 · DISCOVERY 04</div>
        <h1>Discovering the Six Seasons of India</h1>
        <p>
          Nature changes through the year. Discover the six seasons and the
          repeating rhythm they create.
        </p>

        <div className="ss-progress-info">
          <span>YOUR SEASON JOURNEY</span>
          <strong>
            STAGE {stage + 1} OF {stages.length}
          </strong>
        </div>
        <div className="ss-progress-track">
          <div style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
        </div>

        <div className="ss-stage-nav">
          {stages.map((name, index) => (
            <button
              key={name}
              className={
                stage === index ? "active" : stage > index ? "done" : ""
              }
              onClick={() => goToStage(index)}
              title={name}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </header>

      <section className="ss-timer-bar">
        <div>
          <span className="ss-live-dot" />
          GUIDED LEARNING
          <strong>{stages[stage]}</strong>
        </div>
        <div className="ss-timer-controls">
          <span className="ss-timer">
            00:{String(seconds).padStart(2, "0")}
          </span>
          <button onClick={() => setPlaying((value) => !value)}>
            {playing ? "Pause timer" : "Resume timer"}
          </button>
          <button onClick={() => setSeconds(45)}>Restart</button>
        </div>
      </section>

      {stage === 0 && (
        <section className="ss-stage ss-cycle-stage">
          <div className="ss-stage-heading">
            <span>DISCOVERY 01 · THE BIG IDEA</span>
            <h2>Nature follows a rhythm</h2>
            <p>
              The weather warms up, gets hot, then it rains. After that, it gets
              cooler before warming up again. This repeating pattern is called
              seasons.
            </p>
          </div>

          <div className="ss-cycle-layout">
            <div className="ss-wheel-scene">
              <div className="ss-orbit ss-orbit-one" />
              <div className="ss-orbit ss-orbit-two" />
              <div className="ss-wheel-center">
                <div
                  className={`ss-season-sky ss-sky-${seasons[activeSeason].scene}`}
                >
                  <div className="ss-scene-sun" />
                  <div className="ss-scene-cloud" />
                  <div className="ss-scene-ground" />
                  <div className="ss-scene-tree">
                    <i />
                    <b />
                  </div>
                  <div className="ss-scene-rain">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="ss-scene-petals">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <div className="ss-wheel-label">
                  <span>NOW EXPLORING</span>
                  <strong>{seasons[activeSeason].name}</strong>
                  <small>{seasons[activeSeason].english}</small>
                </div>
              </div>

              <div className="ss-wheel-caption">
                <span className="ss-wheel-dot" />
                THE CYCLE REPEATS EVERY YEAR
              </div>
            </div>

            <div className="ss-cycle-copy">
              <span className="ss-mini-label">WATCH THE CYCLE</span>
              <h3>{seasons[activeSeason].name}</h3>
              <h4>{seasons[activeSeason].english}</h4>
              <p>{seasons[activeSeason].description}</p>
              <div className="ss-cycle-note">
                <strong>Remember</strong>
                <p>
                  Seasons are a natural rhythm that repeats itself every year.
                </p>
              </div>
              <div className="ss-cycle-dots">
                {seasons.map((season, index) => (
                  <button
                    key={season.name}
                    className={activeSeason === index ? "selected" : ""}
                    style={{ "--season-colour": season.colour }}
                    onClick={() => setActiveSeason(index)}
                    aria-label={`Explore ${season.name}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="ss-stage">
          <div className="ss-stage-heading">
            <span>DISCOVERY 02 · SIX SEASONS</span>
            <h2>Meet the six seasons of India</h2>
            <p>
              Select each season to explore its name and the seasonal change
              described in the textbook.
            </p>
          </div>

          <div className="ss-season-grid">
            {seasons.map((season, index) => (
              <button
                key={season.name}
                className={`ss-season-card ${activeSeason === index ? "selected" : ""}`}
                style={{ "--season-colour": season.colour }}
                onClick={() => setActiveSeason(index)}
              >
                <div className={`ss-season-art ss-art-${season.scene}`}>
                  <div className="ss-art-sun" />
                  <div className="ss-art-cloud" />
                  <div className="ss-art-hill" />
                  <div className="ss-art-tree">
                    <i />
                    <b />
                  </div>
                  <div className="ss-art-rain">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="ss-art-petals">
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <span className="ss-season-index">0{index + 1}</span>
                <strong>{season.name}</strong>
                <small>{season.english}</small>
                <p>{season.description}</p>
                <span className="ss-card-action">
                  {activeSeason === index ? "EXPLORING" : "EXPLORE SEASON"}
                </span>
              </button>
            ))}
          </div>

          <div className="ss-selected-season">
            <span>YOUR SELECTED SEASON</span>
            <strong>
              {seasons[activeSeason].name} · {seasons[activeSeason].english}
            </strong>
            <p>{seasons[activeSeason].nature}</p>
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="ss-stage">
          <div className="ss-stage-heading">
            <span>DISCOVERY 03 · NATURE'S CLUES</span>
            <h2>Nature gives us signs</h2>
            <p>
              Observe the changes around you. Nature, animals and the weather
              can give us clues about what may happen.
            </p>
          </div>

          <div className="ss-clue-grid">
            <article className="ss-clue-card ss-ant-card">
              <div className="ss-ant-scene">
                <div className="ss-ant-ground" />
                <div className="ss-ant-line">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="ss-ant-eggs">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <div>
                <span>DO YOU KNOW?</span>
                <h3>Ants carrying eggs</h3>
                <p>
                  When you see ants carrying eggs to higher ground, it is a
                  natural sign that rain is coming soon.
                </p>
              </div>
            </article>

            <article className="ss-clue-card ss-snake-card">
              <div className="ss-snake-scene">
                <div className="ss-snake-water">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="ss-snake-burrow" />
                <div className="ss-snake">
                  <i />
                  <b />
                </div>
              </div>
              <div>
                <span>DO YOU KNOW?</span>
                <h3>Snakes during monsoon</h3>
                <p>
                  During the monsoon, snakes come out of flooded burrows. Nag
                  Panchami is celebrated to show respect to nature and reptiles.
                </p>
              </div>
            </article>
          </div>

          <div className="ss-observe-panel">
            <div>
              <span>OBSERVE AND THINK</span>
              <h3>What signs have you noticed?</h3>
              <p>
                Think about changes in plants, animals, air, water and human
                activities around you.
              </p>
            </div>
            <textarea
              value={observations.weather}
              onChange={(event) =>
                setObservations((old) => ({
                  ...old,
                  weather: event.target.value,
                }))
              }
              placeholder="Write one nature clue you have noticed..."
              rows={3}
            />
          </div>
        </section>
      )}

      {stage === 3 && (
        <section className="ss-stage">
          <div className="ss-stage-heading">
            <span>DISCOVERY 04 · FESTIVAL MATCH</span>
            <h2>Festivals and seasons</h2>
            <p>
              Many festivals in India are connected with seasons. Match each
              festival group with the correct seasonal clue from the textbook.
            </p>
          </div>

          <div className="ss-festival-game">
            <div className="ss-festival-instructions">
              <strong>HOW TO PLAY</strong>
              <span>
                Choose a season for every festival group, then check your
                answers.
              </span>
            </div>

            {festivalQuestions.map((item, index) => (
              <div className="ss-festival-row" key={item.festival}>
                <div className="ss-festival-number">0{index + 1}</div>
                <div className="ss-festival-name">
                  <strong>{item.festival}</strong>
                  <small>{item.clue}</small>
                </div>
                <select
                  value={festivalAnswers[index] || ""}
                  onChange={(event) =>
                    chooseFestival(index, event.target.value)
                  }
                >
                  <option value="">Choose a description</option>
                  {[
                    "Spring — when flowers bloom",
                    "Autumn — after crops are harvested",
                    "New year and harvest festival",
                    "Winter",
                  ].map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {festivalChecked && (
                  <span
                    className={
                      festivalAnswers[index] === item.answer
                        ? "ss-correct"
                        : "ss-incorrect"
                    }
                  >
                    {festivalAnswers[index] === item.answer
                      ? "Correct"
                      : `Answer: ${item.answer}`}
                  </span>
                )}
              </div>
            ))}

            <button
              className="ss-primary-button"
              onClick={() => setFestivalChecked(true)}
              disabled={
                Object.keys(festivalAnswers).length !== festivalQuestions.length
              }
            >
              Check festival matches
            </button>

            {festivalChecked && (
              <div className="ss-game-result">
                <strong>{correctFestivalCount} / 4 correct</strong>
                <p>
                  {correctFestivalCount === 4
                    ? "Wonderful! You matched all the festival clues."
                    : "Review the clues and try again."}
                </p>
                <button
                  onClick={() => {
                    setFestivalAnswers({});
                    setFestivalChecked(false);
                  }}
                >
                  Try again
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 4 && (
        <section className="ss-stage">
          <div className="ss-stage-heading">
            <span>DISCOVERY 05 · YOUR REGION</span>
            <h2>Build your regional season journal</h2>
            <p>
              The months of each season can be filled in for your own region.
              Ask your family members and record what you observe.
            </p>
          </div>

          <div className="ss-region-note">
            <strong>Every region can be different.</strong>
            <p>
              Winter in Kerala is different from winter in Kashmir valley.
              Monsoon in Assam is different from Rajasthan.
            </p>
          </div>

          <div className="ss-month-table">
            <div className="ss-month-header">
              <span>SEASON</span>
              <span>MONTHS IN YOUR REGION</span>
            </div>
            {seasons.map((season) => (
              <label className="ss-month-row" key={season.name}>
                <span>
                  <i style={{ background: season.colour }} />
                  <strong>{season.name}</strong>
                  <small>{season.english}</small>
                </span>
                <input
                  value={monthEntries[season.name] || ""}
                  onChange={(event) =>
                    setMonthEntries((old) => ({
                      ...old,
                      [season.name]: event.target.value,
                    }))
                  }
                  placeholder="Write the months..."
                />
              </label>
            ))}
          </div>

          <div className="ss-journal-grid">
            {[
              ["plants", "Plant life"],
              ["animals", "Birds and animals"],
              ["weather", "Air, heat and light"],
              ["water", "Water and water bodies"],
              ["people", "Human activities"],
            ].map(([key, label]) => (
              <label key={key}>
                <span>{label}</span>
                <textarea
                  value={observations[key]}
                  onChange={(event) =>
                    setObservations((old) => ({
                      ...old,
                      [key]: event.target.value,
                    }))
                  }
                  placeholder={`What changes do you notice in ${label.toLowerCase()}?`}
                  rows={2}
                />
              </label>
            ))}
          </div>

          <div className="ss-journal-prompt">
            <strong>Classroom activity</strong>
            <p>
              Observe the five themes throughout the year. Form groups, study
              the patterns across different time periods, create a poster and
              present it to the class. Then form new groups for April–June,
              July–September, October–December and January–March. Use the
              observations to create a short story about each period.
            </p>
          </div>
        </section>
      )}

      {stage === 5 && (
        <section className="ss-stage">
          <div className="ss-stage-heading">
            <span>DISCOVERY 06 · QUICK CHALLENGE</span>
            <h2>Are you a season explorer?</h2>
            <p>Answer these questions to check what you have discovered.</p>
          </div>

          <div className="ss-quiz">
            {quizQuestions.map((question, index) => (
              <div className="ss-quiz-question" key={question.question}>
                <span>QUESTION 0{index + 1}</span>
                <h3>{question.question}</h3>
                <div className="ss-quiz-options">
                  {question.options.map((option) => (
                    <button
                      key={option}
                      className={quizAnswers[index] === option ? "chosen" : ""}
                      onClick={() => {
                        setQuizAnswers((old) => ({ ...old, [index]: option }));
                        setQuizChecked(false);
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                {quizChecked && (
                  <small
                    className={
                      quizAnswers[index] === question.answer
                        ? "ss-correct"
                        : "ss-incorrect"
                    }
                  >
                    {quizAnswers[index] === question.answer
                      ? "Correct!"
                      : `Correct answer: ${question.answer}`}
                  </small>
                )}
              </div>
            ))}

            <button
              className="ss-primary-button"
              onClick={() => setQuizChecked(true)}
              disabled={
                Object.keys(quizAnswers).length !== quizQuestions.length
              }
            >
              Check my answers
            </button>

            {quizChecked && (
              <div className="ss-final-result">
                <div className="ss-result-orbit">
                  <span>{quizScore}/4</span>
                </div>
                <h3>
                  {quizScore === 4 ? "Season superstar!" : "Good learning!"}
                </h3>
                <p>
                  You explored the six seasons and learned how nature follows a
                  repeating rhythm.
                </p>
                <button
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizChecked(false);
                  }}
                >
                  Play again
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <footer className="ss-navigation">
        <button
          className="ss-secondary-button"
          onClick={previousStage}
          disabled={stage === 0}
        >
          Previous stage
        </button>
        <div>
          <span>
            {stage + 1} / {stages.length}
          </span>
          <strong>{stages[stage]}</strong>
        </div>
        <button
          className="ss-primary-button"
          onClick={() =>
            stage === stages.length - 1 ? goToStage(0) : nextStage()
          }
        >
          {stage === stages.length - 1 ? "Restart journey" : "Next stage"}
        </button>
      </footer>
    </div>
  );
}

export default DiscoveringSixSeasons;
