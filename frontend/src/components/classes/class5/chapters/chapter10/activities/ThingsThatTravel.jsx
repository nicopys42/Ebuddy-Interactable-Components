import React, { useEffect, useState } from "react";
import "./ThingsThatTravel.css";

const stages = [
  "The Travelling Flower",
  "Indian Cows in Brazil",
  "Things Around Us",
  "The Web of Life",
  "Explorer Challenge",
];

const questions = [
  {
    question: "Where did the marigold flower originally come from?",
    options: ["India", "Mexico", "Brazil", "China"],
    answer: 1,
    explanation:
      "The marigold originally came from Mexico. It travelled across the world and found a new home in India.",
  },
  {
    question: "How did the marigold become part of Indian celebrations?",
    options: [
      "It was brought from Brazil.",
      "It grew only in India.",
      "It travelled from Mexico to India.",
      "It was discovered in China.",
    ],
    answer: 2,
    explanation:
      "The flower travelled from Mexico to India and became popular in temples, homes, weddings and Diwali celebrations.",
  },
  {
    question: "Which traders took Indian cows to Brazil?",
    options: [
      "Arab traders",
      "Portuguese traders",
      "Chinese traders",
      "Indian farmers",
    ],
    answer: 1,
    explanation: "Portuguese traders took Indian cows to Brazil long ago.",
  },
  {
    question: "Which three Indian cow breeds are mentioned in the textbook?",
    options: [
      "Gir, Kankrej and Ongole",
      "Gir, Sahiwal and Red Sindhi",
      "Ongole, Jersey and Holstein",
      "Kankrej, Jersey and Gir",
    ],
    answer: 0,
    explanation:
      "The three breeds are Gir, Kankrej and Ongole. The textbook says they provide more than three-fourths of Brazil's milk.",
  },
  {
    question: "What does the Web of Life teach us?",
    options: [
      "Only animals travel.",
      "Countries should remain separate.",
      "People, plants, animals and ideas are connected.",
      "Flowers cannot grow in new places.",
    ],
    answer: 2,
    explanation:
      "We are connected through journeys, sharing, learning and the blending of cultures.",
  },
  {
    question: "Which activity helps us discover where things come from?",
    options: [
      "Ignoring their origins",
      "Finding their original places",
      "Keeping them hidden",
      "Avoiding new cultures",
    ],
    answer: 1,
    explanation:
      "The textbook encourages us to investigate the origins of things around us and trace their journeys.",
  },
];

function ThingsThatTravel() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(60);
  const [paused, setPaused] = useState(false);
  const [visited, setVisited] = useState([0]);
  const [flowerChoice, setFlowerChoice] = useState("");
  const [cowChoice, setCowChoice] = useState("");
  const [originChoice, setOriginChoice] = useState("");
  const [revealed, setRevealed] = useState([]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showActivity, setShowActivity] = useState(false);

  const completed = visited.length === stages.length;
  const quizScore = questions.filter(
    (q, i) => quizAnswers[i] === q.answer,
  ).length;

  const progress = ((stage + (60 - seconds) / 60) / stages.length) * 100;

  const changeStage = (next) => {
    const safe = Math.max(0, Math.min(next, stages.length - 1));

    setStage(safe);
    setSeconds(60);
    setVisited((old) => (old.includes(safe) ? old : [...old, safe]));
  };

  useEffect(() => {
    if (paused || stage === 4 || seconds <= 0) return;

    const timer = setInterval(() => {
      setSeconds((old) => old - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, stage, seconds]);

  useEffect(() => {
    if (seconds === 0 && stage < 4 && !paused) {
      const timeout = setTimeout(() => {
        changeStage(stage + 1);
      }, 700);

      return () => clearTimeout(timeout);
    }
  }, [seconds, stage, paused]);

  const toggleReveal = (id) => {
    setRevealed((old) =>
      old.includes(id) ? old.filter((item) => item !== id) : [...old, id],
    );
  };

  const selectAnswer = (index, answer) => {
    if (quizSubmitted) return;
    setQuizAnswers((old) => ({ ...old, [index]: answer }));
  };

  const finishQuiz = () => {
    if (Object.keys(quizAnswers).length !== questions.length) return;
    setQuizSubmitted(true);
  };

  const restart = () => {
    setStage(0);
    setSeconds(60);
    setPaused(false);
    setVisited([0]);
    setFlowerChoice("");
    setCowChoice("");
    setOriginChoice("");
    setRevealed([]);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setShowActivity(false);
  };

  return (
    <div className="things-travel">
      {/* LEARNING PROGRESS */}
      <div className="tt-topbar">
        <div className="tt-progress-info">
          <div>
            <span>YOUR EXPLORATION</span>
            <strong>{Math.round(progress)}% COMPLETED</strong>
          </div>

          <div className="tt-progress-track">
            <div style={{ width: `${progress}%` }} />
          </div>

          <small>
            Stage {stage + 1} of {stages.length}
          </small>
        </div>

        <div className="tt-timer">
          <div>
            <span>LEARNING TIME</span>
            <strong>
              {stage === 4 ? "QUIZ" : `00:${String(seconds).padStart(2, "0")}`}
            </strong>
          </div>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume timer" : "Pause timer"}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
        </div>
      </div>

      {/* STAGE NAVIGATION */}
      <div className="tt-stage-nav">
        {stages.map((name, i) => (
          <button
            key={name}
            type="button"
            className={`${stage === i ? "active" : ""} ${
              visited.includes(i) ? "visited" : ""
            }`}
            onClick={() => changeStage(i)}
          >
            <span>
              {visited.includes(i) && i !== stage ? "✓" : `0${i + 1}`}
            </span>
            <small>{name}</small>
          </button>
        ))}
      </div>

      {/* STAGE 1 - MARIGOLD */}
      {stage === 0 && (
        <section className="tt-content" key="flower">
          <header className="tt-heading">
            <span>STORY 05 · PAGE 170</span>
            <h2>The Mexican Marigold Moves into India!</h2>
            <p>
              Can you imagine a flower travelling across oceans and becoming
              part of another country's celebrations? Let's discover its
              journey!
            </p>
          </header>

          <div className="tt-flower-scene">
            <div className="tt-scene-sun" />

            <div className="tt-mexico-land">
              <div className="tt-mountain" />
              <div className="tt-flower-plant">
                <div className="tt-flower-stem" />
                <div className="tt-flower-leaf leaf-left" />
                <div className="tt-flower-leaf leaf-right" />
                <div className="tt-marigold">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <i key={i} style={{ "--petal": i }} />
                  ))}
                  <b />
                </div>
              </div>
              <span>MEXICO</span>
            </div>

            <div className="tt-ocean">
              <div className="tt-ocean-wave wave-one" />
              <div className="tt-ocean-wave wave-two" />
              <div className="tt-travel-route" />
              <div className="tt-travel-dot" />
              <div className="tt-travel-ship">
                <div className="tt-ship-sail" />
                <div className="tt-ship-body" />
              </div>
              <small>ACROSS THE WORLD</small>
            </div>

            <div className="tt-india-land">
              <div className="tt-india-house">
                <div />
              </div>
              <div className="tt-india-flower">
                <div className="tt-marigold small">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <i key={i} style={{ "--petal": i }} />
                  ))}
                  <b />
                </div>
              </div>
              <span>INDIA</span>
            </div>

            <div className="tt-scene-caption">
              <strong>A flower's journey across continents</strong>
              <span>Mexico → India</span>
            </div>
          </div>

          <div className="tt-story-box">
            <span>DISCOVER THE STORY</span>
            <h3>From Mexico to Indian celebrations</h3>
            <p>
              The marigold flower originally came from Mexico. In Mexican
              culture, marigolds are special flowers used during festivals.
            </p>
            <p>
              From Mexico, the flower travelled across the world and reached
              India. It found a new home here.
            </p>
            <p>
              Its bright orange and yellow colours became part of our
              celebrations. Today, we see marigolds in temples, homes, weddings
              and festivals like Diwali.
            </p>
          </div>

          <div className="tt-fact-card">
            <div className="tt-fact-flower">
              <div className="tt-marigold small">
                {Array.from({ length: 12 }).map((_, i) => (
                  <i key={i} style={{ "--petal": i }} />
                ))}
                <b />
              </div>
            </div>
            <div>
              <span>DID YOU KNOW?</span>
              <strong>A flower can become part of a new culture!</strong>
              <p>
                The marigold travelled from Mexico and became an important
                flower in Indian celebrations.
              </p>
            </div>
          </div>

          <div className="tt-interaction">
            <span>LET'S THINK!</span>
            <h3>Why do you think people in India loved marigolds?</h3>
            <p>Choose the answer that makes the most sense.</p>

            {[
              "Their bright colours reminded people of warmth, celebration and spirituality.",
              "They could only grow in Mexico.",
              "They were used only as food.",
            ].map((answer, i) => (
              <button
                key={answer}
                className={flowerChoice === String(i) ? "chosen" : ""}
                onClick={() => setFlowerChoice(String(i))}
              >
                {answer}
              </button>
            ))}

            {flowerChoice !== "" && (
              <div className="tt-feedback">
                {flowerChoice === "0"
                  ? "Correct! The textbook connects the flower's bright colours with warmth, celebration and spirituality."
                  : "Think again! Remember what the textbook says about the bright orange and yellow colours."}
              </div>
            )}
          </div>

          <div className="tt-activity-box">
            <span>TEXTBOOK ACTIVITY · PAGE 170</span>
            <h3>Think like a little explorer</h3>
            <p>
              Why do you think both Indian and Mexican cultures use marigolds
              during their festivals?
            </p>
            <button onClick={() => setShowActivity(!showActivity)}>
              {showActivity ? "Hide reflection" : "Reveal a thinking hint"}
            </button>
            {showActivity && (
              <p className="tt-hint">
                Think about how flowers can represent celebration, traditions,
                warmth and shared feelings across cultures.
              </p>
            )}
          </div>
        </section>
      )}

      {/* STAGE 2 - COWS */}
      {stage === 1 && (
        <section className="tt-content" key="cows">
          <header className="tt-heading">
            <span>STORY 06 · PAGE 171</span>
            <h2>The Cows that Went to Brazil!</h2>
            <p>
              What happens when animals travel to a completely different
              country? Let's follow the journey of three Indian cow breeds!
            </p>
          </header>

          <div className="tt-cow-scene">
            <div className="tt-cow-sun" />

            <div className="tt-cow-country cow-india">
              <div className="tt-cow-field">
                {Array.from({ length: 5 }).map((_, i) => (
                  <i key={i} style={{ "--i": i }} />
                ))}
              </div>

              <div className="tt-cow">
                <div className="tt-cow-body" />
                <div className="tt-cow-head">
                  <i className="tt-horn left" />
                  <i className="tt-horn right" />
                  <i className="tt-cow-eye" />
                  <i className="tt-cow-nose" />
                </div>
                <i className="tt-cow-leg leg-one" />
                <i className="tt-cow-leg leg-two" />
                <i className="tt-cow-tail" />
              </div>

              <span>INDIA</span>
            </div>

            <div className="tt-cow-ocean">
              <div className="tt-ocean-wave wave-one" />
              <div className="tt-ocean-wave wave-two" />
              <div className="tt-cow-route" />
              <div className="tt-cow-ship">
                <div />
                <i />
              </div>
              <small>PORTUGUESE TRADERS</small>
            </div>

            <div className="tt-cow-country cow-brazil">
              <div className="tt-brazil-hill" />
              <div className="tt-brazil-tree">
                <i />
                <b />
              </div>
              <span>BRAZIL</span>
            </div>

            <div className="tt-scene-caption">
              <strong>Indian cows travel to Brazil</strong>
              <span>India → Brazil</span>
            </div>
          </div>

          <div className="tt-story-box">
            <span>DISCOVER THE STORY</span>
            <h3>A journey that changed dairy farming</h3>
            <p>
              Long ago, Portuguese traders took some Indian cows to Brazil.
              These cows were strong, gave good milk and could adapt to the
              weather in Brazil.
            </p>
            <p>
              Over time, these cows grew in number and became very important
              there.
            </p>
            <p>
              Today, more than three-fourths of Brazil's milk comes from three
              Indian cow breeds — Gir, Kankrej and Ongole.
            </p>
            <p>
              These breeds became so important in Brazil that their pictures are
              even found on stamps and coins!
            </p>
          </div>

          <div className="tt-cow-breeds">
            <div className="tt-breed-heading">
              <span>MEET THE THREE BREEDS</span>
              <h3>Indian cows that travelled to Brazil</h3>
              <p>Click each breed to discover its name.</p>
            </div>

            {[
              { name: "Gir", id: "gir", shape: "gir" },
              { name: "Kankrej", id: "kankrej", shape: "kankrej" },
              { name: "Ongole", id: "ongole", shape: "ongole" },
            ].map((breed) => (
              <button
                key={breed.id}
                className={`tt-breed-card ${cowChoice === breed.id ? "selected" : ""}`}
                onClick={() => setCowChoice(breed.id)}
              >
                <div className={`tt-breed-animal ${breed.shape}`}>
                  <div className="tt-breed-body" />
                  <div className="tt-breed-head">
                    <i />
                    <b />
                  </div>
                  <span />
                  <small />
                </div>
                <strong>{breed.name}</strong>
                <small>Indian cow breed</small>
                {cowChoice === breed.id && <em>Found in the textbook!</em>}
              </button>
            ))}
          </div>

          <div className="tt-fact-card cow-fact">
            <div className="tt-milk-animation">
              <div className="tt-milk-drop" />
              <div className="tt-milk-glass" />
            </div>
            <div>
              <span>AMAZING FACT · PAGE 171</span>
              <strong>More than three-fourths!</strong>
              <p>
                More than three-fourths of Brazil's milk comes from Gir, Kankrej
                and Ongole cows.
              </p>
            </div>
          </div>

          <div className="tt-interaction">
            <span>CHECK YOUR UNDERSTANDING</span>
            <h3>Why were Indian cows useful in Brazil?</h3>

            {[
              "They were strong, gave good milk and adapted to the weather.",
              "They could fly across oceans.",
              "They were originally from Brazil.",
            ].map((answer, i) => (
              <button
                key={answer}
                className={cowChoice === `answer-${i}` ? "chosen" : ""}
                onClick={() => setCowChoice(`answer-${i}`)}
              >
                {answer}
              </button>
            ))}

            {cowChoice.startsWith("answer-") && (
              <div className="tt-feedback">
                {cowChoice === "answer-0"
                  ? "Excellent! You understood why these Indian breeds became important in Brazil."
                  : "Not quite. Read the story again and look for the qualities of the Indian cows."}
              </div>
            )}
          </div>

          <div className="tt-activity-box">
            <span>TEXTBOOK WRITING ACTIVITY</span>
            <h3>
              What does this story tell us about animals moving from one place
              to another?
            </h3>
            <button onClick={() => setShowActivity(!showActivity)}>
              {showActivity ? "Hide hint" : "Show thinking hint"}
            </button>
            {showActivity && (
              <p className="tt-hint">
                Think about how animals can adapt to new places and become
                useful to people in different countries.
              </p>
            )}
          </div>
        </section>
      )}

      {/* STAGE 3 - THINGS AROUND US */}
      {stage === 2 && (
        <section className="tt-content" key="origins">
          <header className="tt-heading">
            <span>TEXTBOOK ACTIVITY 4 · PAGE 172</span>
            <h2>Things Around Us Have Journeys Too!</h2>
            <p>
              Look around your home and school. Some things we use every day may
              have travelled from another part of the world.
            </p>
          </header>

          <div className="tt-origin-intro">
            <div className="tt-origin-globe">
              <div className="tt-globe-land" />
              <div className="tt-globe-route" />
            </div>
            <div>
              <span>WORLD EXPLORER</span>
              <h3>Where did it come from?</h3>
              <p>
                Let's investigate different things and discover their origins.
              </p>
            </div>
          </div>

          <div className="tt-origin-grid">
            {[
              {
                id: "clothing",
                title: "Clothing",
                item: "Jeans",
                origin: "America",
                description:
                  "The textbook gives jeans as an example of clothing associated with America.",
                shape: "jeans",
              },
              {
                id: "food",
                title: "Food",
                item: "Food items",
                origin: "Investigate!",
                description:
                  "Find a food item in your home and discover where it originally came from.",
                shape: "food",
              },
              {
                id: "sports",
                title: "Sports",
                item: "Sports",
                origin: "Investigate!",
                description:
                  "Explore the origins of a sport you enjoy playing.",
                shape: "sports",
              },
              {
                id: "music",
                title: "Musical instruments",
                item: "Instruments",
                origin: "Investigate!",
                description:
                  "Find out where a musical instrument originally came from.",
                shape: "music",
              },
              {
                id: "tree",
                title: "Tree",
                item: "Plants and trees",
                origin: "Investigate!",
                description:
                  "Discover whether a tree around you originally came from another region.",
                shape: "tree",
              },
            ].map((item) => (
              <button
                key={item.id}
                className={`tt-origin-card ${originChoice === item.id ? "selected" : ""}`}
                onClick={() => setOriginChoice(item.id)}
              >
                <div className={`tt-origin-illustration ${item.shape}`}>
                  {item.shape === "jeans" && <div className="tt-jeans" />}
                  {item.shape === "food" && <div className="tt-origin-bowl" />}
                  {item.shape === "sports" && <div className="tt-sport-ball" />}
                  {item.shape === "music" && <div className="tt-instrument" />}
                  {item.shape === "tree" && <div className="tt-origin-tree" />}
                </div>
                <strong>{item.title}</strong>
                <span>{item.item}</span>
                <small>{item.origin}</small>

                {originChoice === item.id && <p>{item.description}</p>}
                <em>{originChoice === item.id ? "Selected" : "Investigate"}</em>
              </button>
            ))}
          </div>

          <div className="tt-interaction">
            <span>YOUR TURN</span>
            <h3>Can you become an origin detective?</h3>
            <p>
              Which of these categories would you like to investigate first?
            </p>

            <div className="tt-origin-selected">
              {originChoice
                ? `You selected: ${originChoice === "music" ? "Musical instruments" : originChoice.charAt(0).toUpperCase() + originChoice.slice(1)}`
                : "Choose one of the five categories above."}
            </div>
          </div>

          <div className="tt-activity-box">
            <span>ACTIVITY 4 · YOUR INVESTIGATION</span>
            <h3>Make your own discovery table</h3>
            <p>
              Find a few things in your house or school that may have come from
              another part of the world. Ask an elder or teacher about their
              origins.
            </p>

            <div className="tt-discovery-table">
              <div>
                <strong>ITEM</strong>
                <strong>NAME</strong>
                <strong>ORIGIN</strong>
              </div>
              <div>
                <span>Clothing</span>
                <span>Jeans</span>
                <span>America</span>
              </div>
              <div>
                <span>Food</span>
                <span>________</span>
                <span>________</span>
              </div>
              <div>
                <span>Sports</span>
                <span>________</span>
                <span>________</span>
              </div>
              <div>
                <span>Musical instrument</span>
                <span>________</span>
                <span>________</span>
              </div>
              <div>
                <span>Tree</span>
                <span>________</span>
                <span>________</span>
              </div>
            </div>

            <p className="tt-hint">
              The textbook provides the jeans example. Discover the remaining
              answers through your own investigation.
            </p>
          </div>
        </section>
      )}

      {/* STAGE 4 - WEB OF LIFE */}
      {stage === 3 && (
        <section className="tt-content" key="web">
          <header className="tt-heading">
            <span>WEB OF LIFE · PAGES 172–173</span>
            <h2>We Are All Connected!</h2>
            <p>
              A bird, a flower, a cow, a game or an idea — every journey
              connects people and places.
            </p>
          </header>

          <div className="tt-web-scene">
            <div className="tt-web-orbit orbit-a" />
            <div className="tt-web-orbit orbit-b" />
            <div className="tt-web-center">
              <div className="tt-web-earth">
                <i className="tt-earth-land land-a" />
                <i className="tt-earth-land land-b" />
                <i className="tt-earth-land land-c" />
              </div>
              <strong>ONE CONNECTED WORLD</strong>
            </div>

            {[
              { id: "people", name: "PEOPLE", className: "web-people" },
              { id: "plants", name: "PLANTS", className: "web-plants" },
              { id: "animals", name: "ANIMALS", className: "web-animals" },
              { id: "ideas", name: "IDEAS", className: "web-ideas" },
            ].map((item) => (
              <button
                key={item.id}
                className={`tt-web-node ${item.className} ${
                  revealed.includes(item.id) ? "active" : ""
                }`}
                onClick={() => toggleReveal(item.id)}
              >
                <i />
                <strong>{item.name}</strong>
                <small>
                  {revealed.includes(item.id) ? "CONNECTED!" : "EXPLORE"}
                </small>
              </button>
            ))}

            <div className="tt-web-line line-a" />
            <div className="tt-web-line line-b" />
            <div className="tt-web-line line-c" />
            <div className="tt-web-line line-d" />
          </div>

          <div className="tt-web-explanation">
            <span>EXPLORE THE CONNECTIONS</span>
            <h3>Click each connection to discover more</h3>

            {[
              {
                id: "people",
                title: "People",
                description:
                  "People travel, trade, share knowledge and learn from one another.",
              },
              {
                id: "plants",
                title: "Plants",
                description:
                  "Seeds and plants travel to new lands, where they can grow and become part of new cultures.",
              },
              {
                id: "animals",
                title: "Animals",
                description:
                  "Animals can move across the world and become part of new environments.",
              },
              {
                id: "ideas",
                title: "Ideas",
                description:
                  "Ideas, stories, games and practices travel between people and countries.",
              },
            ].map(
              (item) =>
                revealed.includes(item.id) && (
                  <div className="tt-web-detail" key={item.id}>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                  </div>
                ),
            )}
          </div>

          <div className="tt-story-box tt-web-story">
            <span>THE BIG IDEA</span>
            <h3>The Web of Life</h3>
            <p>
              These stories are not just about birds, plants or objects. They
              are stories of people, journeys, sharing and the blending of
              cultures.
            </p>
            <p>
              We may speak different languages or play different games, but we
              all learn from and inspire one another.
            </p>
            <p>
              Our Earth is a living web of life where people, animals, plants
              and ideas travel, mix and grow together.
            </p>
          </div>

          <div className="tt-activity-box">
            <span>ACTIVITY 5 · PAGE 173</span>
            <h3>Interview someone in your family!</h3>
            <p>
              Ask a grandparent or neighbour about a food item, song or custom
              that was not common during their childhood but is common today.
            </p>
            <button onClick={() => setShowActivity(!showActivity)}>
              {showActivity
                ? "Hide interview questions"
                : "Open interview questions"}
            </button>

            {showActivity && (
              <div className="tt-interview">
                <p>
                  1. What food item, song or custom is common today but was not
                  common in your childhood?
                </p>
                <p>2. Where did it come from?</p>
                <p>3. How did people start using or enjoying it?</p>
                <p>4. What has changed over the years?</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* STAGE 5 - EXPLORER CHALLENGE */}
      {stage === 4 && (
        <section className="tt-content" key="challenge">
          <header className="tt-heading">
            <span>FINAL ADVENTURE · REVISION</span>
            <h2>Become a Things That Travel Explorer!</h2>
            <p>
              You have travelled from Mexico to India and from India to Brazil.
              Now let's see what you have discovered!
            </p>
          </header>

          <div className="tt-challenge-intro">
            <div className="tt-challenge-globe">
              <div />
            </div>
            <strong>Your final knowledge mission</strong>
            <span>6 QUESTIONS · TEXTBOOK-BASED</span>
          </div>

          <div className="tt-quiz-progress">
            <div
              style={{
                width: `${(Object.keys(quizAnswers).length / questions.length) * 100}%`,
              }}
            />
          </div>

          <p className="tt-quiz-count">
            {Object.keys(quizAnswers).length} of {questions.length} answered
          </p>

          {!quizSubmitted ? (
            <>
              {questions.map((q, i) => (
                <div className="tt-question" key={i}>
                  <span>QUESTION {i + 1}</span>
                  <h3>{q.question}</h3>

                  <div className="tt-options">
                    {q.options.map((option, j) => (
                      <button
                        key={j}
                        className={quizAnswers[i] === j ? "chosen" : ""}
                        onClick={() => selectAnswer(i, j)}
                      >
                        <i>{String.fromCharCode(65 + j)}</i>
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <button
                className="tt-submit"
                onClick={finishQuiz}
                disabled={Object.keys(quizAnswers).length !== questions.length}
              >
                Submit my answers
              </button>
            </>
          ) : (
            <div className="tt-quiz-result">
              <div className="tt-result-sun" />
              <span>EXPLORER REPORT</span>
              <h3>
                {quizScore >= 5
                  ? "Excellent Exploration!"
                  : "Well Done, Explorer!"}
              </h3>
              <strong>
                {quizScore}/{questions.length}
              </strong>
              <p>
                You answered {quizScore} questions correctly. Read the
                explanations below to learn anything you missed.
              </p>

              {questions.map((q, i) => (
                <div className="tt-result-answer" key={i}>
                  <strong>
                    {i + 1}.{" "}
                    {quizAnswers[i] === q.answer ? "Correct" : "Let's learn"}
                  </strong>
                  <p>{q.explanation}</p>
                </div>
              ))}

              <button onClick={restart}>Explore again</button>
            </div>
          )}

          <div className="tt-activity-box">
            <span>TEXTBOOK ACTIVITY 5 · MAP EXPLORATION</span>
            <h3>Trace the journeys!</h3>
            <p>
              List things that came to India from other countries and things
              that travelled from India to the world. Use two different coloured
              strings to trace their journeys on a map.
            </p>

            <div className="tt-map-legend">
              <span>
                <i className="from-india" /> From India to the world
              </span>
              <span>
                <i className="to-india" /> From other countries to India
              </span>
            </div>

            <div className="tt-journey-examples">
              <div>
                <strong>Travelling to India</strong>
                <p>Marigold — Mexico to India</p>
              </div>
              <div>
                <strong>Travelling from India</strong>
                <p>Indian cow breeds — India to Brazil</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* BOTTOM NAVIGATION */}
      <div className="tt-navigation">
        <button onClick={() => changeStage(stage - 1)} disabled={stage === 0}>
          ← Previous
        </button>

        <span>
          {stage + 1} / {stages.length}
        </span>

        {stage < 4 ? (
          <button onClick={() => changeStage(stage + 1)}>
            Next adventure →
          </button>
        ) : (
          <button onClick={restart}>Start again ↻</button>
        )}
      </div>

      <footer className="tt-footer">
        <div className="tt-footer-earth">
          <i />
        </div>
        <strong>Every journey connects our world.</strong>
        <p>People, plants, animals and ideas travel, mix and grow together.</p>
        <span>CHAPTER 10 · EARTH — OUR SHARED HOME</span>
      </footer>
    </div>
  );
}

export default ThingsThatTravel;
