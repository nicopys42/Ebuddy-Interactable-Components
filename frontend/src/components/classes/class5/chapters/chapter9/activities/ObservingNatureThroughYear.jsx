import React, { useEffect, useMemo, useState } from "react";
import "./ObservingNatureThroughYear.css";

const periods = [
  "April – June",
  "July – September",
  "October – December",
  "January – March",
];

const themes = [
  {
    id: "plants",
    title: "Plant life",
    short: "PLANT LIFE",
    observations: ["Leaves", "Flowers", "Fruits"],
    description: "Notice how leaves, flowers and fruits change.",
  },
  {
    id: "animals",
    title: "Birds and animals",
    short: "BIRDS & ANIMALS",
    observations: ["Birds", "Animal behaviour", "Koel sings"],
    description: "Observe birds and animals around you.",
  },
  {
    id: "air",
    title: "Air, heat and light",
    short: "AIR, HEAT & LIGHT",
    observations: ["Air feels warm", "Weather gets hot", "Air feels cooler"],
    description: "Notice how the air feels and how the weather changes.",
  },
  {
    id: "water",
    title: "Water and water bodies",
    short: "WATER",
    observations: ["Rain", "Ponds", "Puddles"],
    description: "Observe rain, ponds and puddles.",
  },
  {
    id: "human",
    title: "Human activities",
    short: "HUMAN ACTIVITIES",
    observations: ["Planting seeds", "Crops", "Food and clothing"],
    description: "Notice what people do throughout the year.",
  },
];

const stageNames = [
  "Nature journal",
  "Seasons' chart",
  "Track the changes",
  "Story circle",
  "Discover seasons",
];

const periodExamples = {
  "April – June": {
    plants: ["Leaves", "Flowers", "Fruits"],
    animals: ["Birds", "Animal behaviour", "Koel sings"],
    air: ["Weather warms up", "Weather gets hot", "Weather gets cooler"],
    water: ["Rain", "Ponds", "Puddles"],
    human: ["Planting seeds", "Crops", "Food and clothing"],
  },
  "July – September": {
    plants: ["Leaves", "Flowers", "Fruits"],
    animals: ["Birds", "Animal behaviour", "Koel sings"],
    air: ["Weather warms up", "Weather gets hot", "Weather gets cooler"],
    water: ["Rain", "Ponds", "Puddles"],
    human: ["Planting seeds", "Crops", "Food and clothing"],
  },
  "October – December": {
    plants: ["Leaves", "Flowers", "Fruits"],
    animals: ["Birds", "Animal behaviour", "Koel sings"],
    air: ["Weather warms up", "Weather gets hot", "Weather gets cooler"],
    water: ["Rain", "Ponds", "Puddles"],
    human: ["Planting seeds", "Crops", "Food and clothing"],
  },
  "January – March": {
    plants: ["Leaves", "Flowers", "Fruits"],
    animals: ["Birds", "Animal behaviour", "Koel sings"],
    air: ["Weather warms up", "Weather gets hot", "Weather gets cooler"],
    water: ["Rain", "Ponds", "Puddles"],
    human: ["Planting seeds", "Crops", "Food and clothing"],
  },
};

const groupThemes = [
  "Plant life",
  "Birds and animals",
  "Air, heat and light",
  "Water and water bodies",
  "Human activities",
];

const storyPrompts = {
  "April – June":
    "Describe what you observed in plants, animals, air, water and human activities during April – June.",
  "July – September":
    "Describe what you observed in plants, animals, air, water and human activities during July – September.",
  "October – December":
    "Describe what you observed in plants, animals, air, water and human activities during October – December.",
  "January – March":
    "Describe what you observed in plants, animals, air, water and human activities during January – March.",
};

const quizQuestions = [
  {
    question: "Which five themes are used in the Seasons' Chart?",
    options: [
      "Plant life, birds and animals, air/heat/light, water, human activities",
      "Mountains, oceans, planets, stars, rocks",
      "Sports, music, games, books, travel",
    ],
    answer: 0,
    explanation:
      "The classroom chart has five themes: plant life; birds and animals; air, heat and light; water and water bodies; and human activities.",
  },
  {
    question: "What do the four columns of the chart represent?",
    options: [
      "Four school subjects",
      "Four time periods of the year",
      "Four types of plants",
    ],
    answer: 1,
    explanation:
      "The chart is divided into April–June, July–September, October–December and January–March.",
  },
  {
    question:
      "What does the singing of the koel indicate to farmers in Odisha?",
    options: [
      "The rains are coming",
      "Winter has ended",
      "The harvest is complete",
    ],
    answer: 0,
    explanation:
      "The textbook tells us that in Odisha, when the koel sings, farmers know the rains are coming and start planting seeds.",
  },
  {
    question: "What is the repeating pattern of changes in nature called?",
    options: ["A timetable", "A season", "A classroom chart"],
    answer: 1,
    explanation:
      "The repeating pattern of changes in nature is what we call seasons.",
  },
];

function Icon({ type }) {
  const paths = {
    leaf: (
      <>
        <path d="M19 4C10 4 5 8 5 15c0 3 2 5 5 5 7 0 9-7 9-16Z" />
        <path d="M4 21c3-6 7-9 12-13" />
      </>
    ),
    bird: (
      <>
        <path d="M3 15c4-1 6-5 10-5 3 0 5 2 8 2-2 5-6 8-11 8-3 0-5-2-7-5Z" />
        <path d="m14 10 2-4 3 3M19 12l3 1-3 2" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </>
    ),
    water: <path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z" />,
    people: (
      <>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M3 20c0-4 2-6 6-6s6 2 6 6m0-5c4-1 7 1 7 5" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[type] || paths.leaf}
    </svg>
  );
}

function NatureScene({ scene = 0 }) {
  return (
    <div className={`ont-scene ont-scene-${scene}`}>
      <div className="ont-scene-sky">
        <div className="ont-scene-sun" />
        <div className="ont-scene-cloud ont-cloud-a" />
        <div className="ont-scene-cloud ont-cloud-b" />
      </div>

      <div className="ont-hill ont-hill-back" />
      <div className="ont-hill ont-hill-front" />

      <div className="ont-tree ont-tree-one">
        <span className="ont-trunk" />
        <i className="ont-crown crown-a" />
        <i className="ont-crown crown-b" />
        <i className="ont-crown crown-c" />
      </div>

      <div className="ont-tree ont-tree-two">
        <span className="ont-trunk" />
        <i className="ont-crown crown-a" />
        <i className="ont-crown crown-b" />
      </div>

      <div className="ont-flower ont-flower-one">
        <i />
      </div>
      <div className="ont-flower ont-flower-two">
        <i />
      </div>
      <div className="ont-flower ont-flower-three">
        <i />
      </div>

      <div className="ont-bird ont-bird-one" />
      <div className="ont-bird ont-bird-two" />

      <div className="ont-scene-caption">
        {["OBSERVE", "RECORD", "COMPARE", "SHARE"][scene % 4]}
      </div>
    </div>
  );
}

function StageHeader({ number, eyebrow, title, description }) {
  return (
    <div className="ont-stage-header">
      <span className="ont-stage-eyebrow">
        <span className="ont-stage-number">{number}</span>
        {eyebrow}
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

export default function ObservingNatureThroughYear() {
  const [stage, setStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [seconds, setSeconds] = useState(45);
  const [selectedPeriod, setSelectedPeriod] = useState(periods[0]);
  const [selectedTheme, setSelectedTheme] = useState("plants");
  const [chart, setChart] = useState({});
  const [selectedGroup, setSelectedGroup] = useState(0);
  const [selectedStoryPeriod, setSelectedStoryPeriod] = useState(periods[0]);
  const [story, setStory] = useState("");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [journalNotes, setJournalNotes] = useState("");
  const [showFact, setShowFact] = useState(false);

  useEffect(() => {
    if (!autoPlay || stage === 4) return undefined;

    const timer = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          setStage((previous) => Math.min(previous + 1, 4));
          return 45;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [autoPlay, stage]);

  useEffect(() => {
    setSeconds(45);
  }, [stage]);

  const selectedThemeData = themes.find((item) => item.id === selectedTheme);
  const selectedOptions = periodExamples[selectedPeriod]?.[selectedTheme] || [];

  const filledCount = useMemo(
    () => Object.values(chart).filter(Boolean).length,
    [chart],
  );

  const progress = ((stage + 1) / 5) * 100;

  function goToStage(nextStage) {
    setStage(Math.max(0, Math.min(4, nextStage)));
    setSeconds(45);
  }

  function toggleChartCell(period, themeId, value) {
    const key = `${period}-${themeId}`;
    setChart((previous) => ({
      ...previous,
      [key]: previous[key] === value ? "" : value,
    }));
  }

  function checkQuiz() {
    if (quizChoice === null || quizChecked) return;
    setQuizChecked(true);
    if (quizChoice === quizQuestions[quizIndex].answer) {
      setQuizScore((score) => score + 1);
    }
  }

  function nextQuiz() {
    setQuizChoice(null);
    setQuizChecked(false);
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex((index) => index + 1);
    } else {
      setQuizIndex(0);
      setQuizScore(0);
    }
  }

  return (
    <main className="ont-prototype">
      <header className="ont-hero">
        <div className="ont-hero-copy">
          <div className="ont-kicker">CHAPTER 9 · DISCOVERY 03</div>
          <h1>Observing Nature Through the Year</h1>
          <p>
            Become a nature observer. Follow changes in plants, animals,
            sunlight, water and human activities throughout the year.
          </p>
          <div className="ont-hero-meta">
            <span>5 LEARNING STAGES</span>
            <span>SEASONS' JOURNAL</span>
            <span>CLASSROOM ACTIVITY</span>
          </div>
        </div>
        <NatureScene scene={stage % 4} />
      </header>

      <section className="ont-progress-panel">
        <div className="ont-progress-top">
          <span>YOUR NATURE EXPLORATION</span>
          <strong>STAGE {stage + 1} / 5</strong>
        </div>
        <div className="ont-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>
        <div className="ont-stage-steps">
          {stageNames.map((name, index) => (
            <button
              type="button"
              key={name}
              className={
                index === stage ? "active" : index < stage ? "done" : ""
              }
              onClick={() => goToStage(index)}
            >
              <span>{index + 1}</span>
              {name}
            </button>
          ))}
        </div>
        <div className="ont-timer-row">
          <div className="ont-timer-copy">
            <span className={`ont-timer-dot ${autoPlay ? "running" : ""}`} />
            {autoPlay
              ? `Automatic learning progression · ${seconds}s`
              : "Automatic progression paused"}
          </div>
          <button
            type="button"
            className="ont-timer-button"
            onClick={() => setAutoPlay((value) => !value)}
          >
            {autoPlay ? "Pause timer" : "Resume timer"}
          </button>
        </div>
      </section>

      {stage === 0 && (
        <section className="ont-stage ont-fade-in">
          <StageHeader
            number="01"
            eyebrow="SEASONS' JOURNAL"
            title="Look closely. What is changing?"
            description="Saba and Aparna observed the world around them over the year. Now become a nature explorer and record what you notice."
          />

          <div className="ont-journal-layout">
            <NatureScene scene={0} />
            <div className="ont-journal-card">
              <span className="ont-card-label">YOUR OBSERVATION JOURNAL</span>
              <h3>What have you noticed?</h3>
              <p>
                Think about plants, birds and animals, the air, heat and light,
                water, and what people do.
              </p>
              <label htmlFor="ont-journal-note">Write an observation</label>
              <textarea
                id="ont-journal-note"
                value={journalNotes}
                onChange={(event) => setJournalNotes(event.target.value)}
                placeholder="I noticed..."
                rows={4}
              />
              <div className="ont-journal-tip">
                Your observations will help you fill the Seasons' Chart.
              </div>
            </div>
          </div>

          <div className="ont-fact-strip">
            <div className="ont-fact-icon">
              <Icon type="bird" />
            </div>
            <div>
              <span>DO YOU KNOW?</span>
              <p>
                In Odisha, when the koel (cuckoo) sings, farmers know the rains
                are coming. That is when they start planting seeds.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowFact((value) => !value)}
            >
              {showFact ? "Hide fact" : "Explore fact"}
            </button>
          </div>
          {showFact && (
            <div className="ont-fact-detail ont-fade-in">
              <strong>Nature gives clues.</strong>
              <p>
                The koel's song is an observation that helps farmers know that
                the rains are coming.
              </p>
            </div>
          )}
        </section>
      )}

      {stage === 1 && (
        <section className="ont-stage ont-fade-in">
          <StageHeader
            number="02"
            eyebrow="CLASSROOM ACTIVITY · SEASONS' CHART"
            title="Build the year on one chart"
            description="The textbook chart has four time periods and five themes. Select a period, choose a theme, and add an observation."
          />

          <div className="ont-chart-controls">
            <div>
              <span className="ont-card-label">CHOOSE A TIME PERIOD</span>
              <div className="ont-period-tabs">
                {periods.map((period) => (
                  <button
                    type="button"
                    key={period}
                    className={selectedPeriod === period ? "selected" : ""}
                    onClick={() => setSelectedPeriod(period)}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            <div className="ont-chart-count">
              <strong>{filledCount}</strong>
              <span>observations added</span>
            </div>
          </div>

          <div className="ont-theme-picker">
            {themes.map((theme, index) => (
              <button
                type="button"
                key={theme.id}
                className={selectedTheme === theme.id ? "selected" : ""}
                onClick={() => setSelectedTheme(theme.id)}
              >
                <span className="ont-theme-icon">
                  <Icon
                    type={["leaf", "bird", "sun", "water", "people"][index]}
                  />
                </span>
                <span>{theme.title}</span>
              </button>
            ))}
          </div>

          <div className="ont-observation-builder">
            <div className="ont-builder-heading">
              <div>
                <span className="ont-card-label">OBSERVATION BOX</span>
                <h3>{selectedThemeData.title}</h3>
                <p>{selectedThemeData.description}</p>
              </div>
              <span className="ont-period-pill">{selectedPeriod}</span>
            </div>

            <div className="ont-observation-options">
              {selectedOptions.map((option) => {
                const active =
                  chart[`${selectedPeriod}-${selectedTheme}`] === option;
                return (
                  <button
                    type="button"
                    key={option}
                    className={active ? "chosen" : ""}
                    onClick={() =>
                      toggleChartCell(selectedPeriod, selectedTheme, option)
                    }
                  >
                    <span className="ont-option-check">
                      {active ? "✓" : "+"}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>
            <p className="ont-builder-hint">
              Select an observation to add it to your chart. Select it again to
              remove it.
            </p>
          </div>

          <div className="ont-chart-preview">
            <div className="ont-chart-preview-heading">
              <div>
                <span className="ont-card-label">CLASSROOM CHART</span>
                <h3>Your year at a glance</h3>
              </div>
              <span>{filledCount} entries</span>
            </div>
            <div className="ont-chart-scroll">
              <table className="ont-table">
                <thead>
                  <tr>
                    <th>Theme</th>
                    {periods.map((period) => (
                      <th key={period}>{period}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {themes.map((theme) => (
                    <tr key={theme.id}>
                      <th>{theme.title}</th>
                      {periods.map((period) => (
                        <td key={period}>
                          {chart[`${period}-${theme.id}`] ? (
                            <span className="ont-chart-entry">
                              {chart[`${period}-${theme.id}`]}
                            </span>
                          ) : (
                            <span className="ont-empty-entry">
                              Add observation
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="ont-stage ont-fade-in">
          <StageHeader
            number="03"
            eyebrow="TRACKING CHANGES IN A YEAR"
            title="Become a nature research team"
            description="The textbook asks the class to form five groups. Each group studies one theme and tracks how it changes across the four time periods."
          />

          <div className="ont-group-layout">
            <div className="ont-group-list">
              {groupThemes.map((theme, index) => (
                <button
                  type="button"
                  key={theme}
                  className={selectedGroup === index ? "active" : ""}
                  onClick={() => setSelectedGroup(index)}
                >
                  <span className="ont-group-number">0{index + 1}</span>
                  <span>
                    Group {index + 1}
                    <strong>{theme}</strong>
                  </span>
                  <span className="ont-group-arrow">→</span>
                </button>
              ))}
            </div>

            <div className="ont-group-workspace">
              <span className="ont-card-label">
                GROUP {selectedGroup + 1} · RESEARCH THEME
              </span>
              <h3>{groupThemes[selectedGroup]}</h3>
              <p>
                Study the patterns of change in this theme across the four time
                periods. Use your observations to create a poster and present it
                to the class.
              </p>
              <div className="ont-period-timeline">
                {periods.map((period, index) => (
                  <div className="ont-timeline-item" key={period}>
                    <span className="ont-timeline-dot">{index + 1}</span>
                    <strong>{period}</strong>
                    <small>
                      {index === 0
                        ? "Observe"
                        : index === 1
                          ? "Compare"
                          : index === 2
                            ? "Track"
                            : "Present"}
                    </small>
                  </div>
                ))}
              </div>
              <div className="ont-poster-preview">
                <div className="ont-poster-art">
                  <NatureScene scene={selectedGroup % 4} />
                </div>
                <div>
                  <span>YOUR GROUP POSTER</span>
                  <strong>
                    How {groupThemes[selectedGroup].toLowerCase()} changes
                    through the year
                  </strong>
                  <p>
                    Show your observations from each time period. Be creative!
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="ont-example-note">
            <span>TEXTBOOK EXAMPLE</span>
            <p>
              Group 1 can show how plants change in different months — like
              leaves, flowers or fruits. Group 4 can show how ponds, puddles or
              rain changed in different months.
            </p>
          </div>
        </section>
      )}

      {stage === 3 && (
        <section className="ont-stage ont-fade-in">
          <StageHeader
            number="04"
            eyebrow="LOOKING AT THE YEAR TOGETHER"
            title="Join the groups. Tell the story."
            description="Now form new groups with one student from each theme. Each group studies one time period and creates a short story about it."
          />

          <div className="ont-story-layout">
            <div className="ont-story-periods">
              {periods.map((period, index) => (
                <button
                  type="button"
                  key={period}
                  className={selectedStoryPeriod === period ? "active" : ""}
                  onClick={() => setSelectedStoryPeriod(period)}
                >
                  <span>GROUP 0{index + 1}</span>
                  <strong>{period}</strong>
                  <small>Explore this period</small>
                </button>
              ))}
            </div>

            <div className="ont-story-workspace">
              <span className="ont-card-label">GROUP STORY BUILDER</span>
              <h3>{selectedStoryPeriod}</h3>
              <p>{storyPrompts[selectedStoryPeriod]}</p>
              <div className="ont-story-themes">
                {groupThemes.map((theme, index) => (
                  <span key={theme}>
                    <i>{index + 1}</i>
                    {theme}
                  </span>
                ))}
              </div>
              <label htmlFor="ont-story">Write your group's short story</label>
              <textarea
                id="ont-story"
                value={story}
                onChange={(event) => setStory(event.target.value)}
                rows={5}
                placeholder="During this time period, we observed..."
              />
              <div className="ont-story-footer">
                <span>
                  {story.trim().split(/\s+/).filter(Boolean).length} words
                </span>
                <span>Read your story aloud in class.</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {stage === 4 && (
        <section className="ont-stage ont-fade-in">
          <StageHeader
            number="05"
            eyebrow="DISCOVERING SEASONS"
            title="Nature follows a repeating rhythm"
            description="The weather warms up, gets hot, then it rains, and becomes cooler before warming up again. This repeating pattern is called seasons."
          />

          <div className="ont-cycle-card">
            <div className="ont-cycle-orbit">
              <div className="ont-cycle-sun" />
              <div className="ont-cycle-season ont-season-one">
                <span>01</span>
                <strong>Warmer</strong>
              </div>
              <div className="ont-cycle-season ont-season-two">
                <span>02</span>
                <strong>Hot</strong>
              </div>
              <div className="ont-cycle-season ont-season-three">
                <span>03</span>
                <strong>Rain</strong>
              </div>
              <div className="ont-cycle-season ont-season-four">
                <span>04</span>
                <strong>Cooler</strong>
              </div>
            </div>
            <div className="ont-cycle-copy">
              <span className="ont-card-label">A PATTERN THAT REPEATS</span>
              <h3>Changes happen again next year.</h3>
              <p>
                We observe changes in plants, animals, air, water and human
                activities. These changes follow a pattern that repeats every
                year.
              </p>
              <div className="ont-cycle-callout">
                <strong>SEASONS</strong>
                <span>The repeating pattern in nature.</span>
              </div>
            </div>
          </div>

          <div className="ont-india-facts">
            <article>
              <div className="ont-fact-number">01</div>
              <span>DO YOU KNOW?</span>
              <h3>Mawsynram</h3>
              <p>
                India hosts the wettest place on Earth — Mawsynram in Meghalaya.
              </p>
            </article>
            <article>
              <div className="ont-fact-number">02</div>
              <span>DO YOU KNOW?</span>
              <h3>Thar Desert</h3>
              <p>India also has one of the driest places — the Thar Desert.</p>
            </article>
          </div>

          <div className="ont-quiz">
            <div className="ont-quiz-heading">
              <span className="ont-card-label">NATURE OBSERVER CHALLENGE</span>
              <strong>
                QUESTION {quizIndex + 1} / {quizQuestions.length}
              </strong>
            </div>
            <h3>{quizQuestions[quizIndex].question}</h3>
            <div className="ont-quiz-options">
              {quizQuestions[quizIndex].options.map((option, index) => (
                <button
                  type="button"
                  key={option}
                  disabled={quizChecked}
                  className={[
                    quizChoice === index ? "selected" : "",
                    quizChecked && index === quizQuestions[quizIndex].answer
                      ? "correct"
                      : "",
                    quizChecked &&
                    quizChoice === index &&
                    index !== quizQuestions[quizIndex].answer
                      ? "incorrect"
                      : "",
                  ].join(" ")}
                  onClick={() => setQuizChoice(index)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {option}
                </button>
              ))}
            </div>
            {quizChecked && (
              <div className="ont-quiz-feedback">
                {quizChoice === quizQuestions[quizIndex].answer
                  ? "Correct! "
                  : "Not quite. "}
                {quizQuestions[quizIndex].explanation}
              </div>
            )}
            <div className="ont-quiz-actions">
              <span>
                Correct answers: {quizScore} / {quizQuestions.length}
              </span>
              {!quizChecked ? (
                <button
                  type="button"
                  disabled={quizChoice === null}
                  onClick={checkQuiz}
                >
                  Check answer
                </button>
              ) : (
                <button type="button" onClick={nextQuiz}>
                  {quizIndex === quizQuestions.length - 1
                    ? "Try again"
                    : "Next question"}
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      <footer className="ont-navigation">
        <button
          type="button"
          className="ont-nav-secondary"
          onClick={() => goToStage(stage - 1)}
          disabled={stage === 0}
        >
          ← Previous
        </button>
        <span>{stageNames[stage]}</span>
        {stage < 4 ? (
          <button
            type="button"
            className="ont-nav-primary"
            onClick={() => goToStage(stage + 1)}
          >
            Next discovery →
          </button>
        ) : (
          <button
            type="button"
            className="ont-nav-primary"
            onClick={() => {
              goToStage(0);
              setAutoPlay(false);
            }}
          >
            Explore again ↻
          </button>
        )}
      </footer>
    </main>
  );
}
