import React, { useState } from "react";
import "./FoodChoices.css";

const marketItems = [
  {
    id: "mango",
    name: "Local mango",
    emoji: "🥭",
    group: "fruit",
    detail:
      "Appa says local mangoes are fresh because they do not have to travel far to reach us.",
    clue: "LOCAL PRODUCE",
    color: "mango",
  },
  {
    id: "lychee",
    name: "Lychee",
    emoji: "🍒",
    group: "fruit",
    detail:
      "Disha was delighted when Appa brought lychees after almost a year. Some fruits are seasonal, so we wait for them!",
    clue: "SEASONAL JOY",
    color: "lychee",
  },
  {
    id: "amla",
    name: "Amla",
    emoji: "🟢",
    group: "fruit",
    detail:
      "The textbook gives amla as an example of a fruit enjoyed in winter.",
    clue: "WINTER EXAMPLE",
    color: "amla",
  },
  {
    id: "jamun",
    name: "Jamun",
    emoji: "🫐",
    group: "fruit",
    detail:
      "The textbook gives jamun as an example of a fruit enjoyed in summer.",
    clue: "SUMMER EXAMPLE",
    color: "jamun",
  },
  {
    id: "tomato",
    name: "Tomato",
    emoji: "🍅",
    group: "vegetable",
    detail:
      "A familiar vegetable to look for when visiting a market with an elder.",
    clue: "MARKET FIND",
    color: "tomato",
  },
  {
    id: "carrot",
    name: "Carrot",
    emoji: "🥕",
    group: "vegetable",
    detail:
      "Look closely at vegetables while shopping. Notice how elders examine what they buy.",
    clue: "MARKET FIND",
    color: "carrot",
  },
  {
    id: "banana",
    name: "Banana",
    emoji: "🍌",
    group: "fruit",
    detail:
      "A fruit to add to your market exploration. Ask an elder when it is commonly available in your region.",
    clue: "ASK YOUR FAMILY",
    color: "banana",
  },
  {
    id: "spinach",
    name: "Spinach",
    emoji: "🥬",
    group: "vegetable",
    detail:
      "A leafy vegetable to explore. Ask an elder which season is best for it in your area.",
    clue: "ASK YOUR FAMILY",
    color: "spinach",
  },
];

const seasons = [
  {
    id: "summer",
    title: "Summer",
    emoji: "☀️",
    color: "summer",
    fact: "The textbook gives jamun as an example of a summer fruit.",
    foods: ["Jamun 🫐"],
    prompt: "Which fruits do you enjoy during summer where you live?",
  },
  {
    id: "monsoon",
    title: "Rainy days",
    emoji: "🌧️",
    color: "monsoon",
    fact: "Disha's family enjoyed lychees when it was raining. Appa reminded her that lychees are seasonal.",
    foods: ["Lychee 🍒"],
    prompt: "Have you ever waited for a fruit to return to the market?",
  },
  {
    id: "winter",
    title: "Winter",
    emoji: "❄️",
    color: "winter",
    fact: "The textbook gives amla as an example of a winter fruit.",
    foods: ["Amla 🟢"],
    prompt: "Which winter fruits or vegetables are special in your region?",
  },
];

const quizQuestions = [
  {
    q: "Why were Disha and her family so happy to eat lychees?",
    options: [
      "They ate them every day",
      "They enjoyed them after waiting for the seasonal fruit",
      "They grew them in a pot",
    ],
    answer: 1,
    explain: "Lychee is seasonal, so waiting for it made eating it special.",
  },
  {
    q: "Why did Appa like local mangoes?",
    options: [
      "They did not have to travel far to reach them",
      "They were always available",
      "They were kept frozen",
    ],
    answer: 0,
    explain:
      "The textbook says local mangoes are fresh because they do not travel far.",
  },
  {
    q: "Which fruit is given as a winter example?",
    options: ["Jamun", "Amla", "Lychee"],
    answer: 1,
    explain: "Amla is the winter example in the textbook.",
  },
  {
    q: "Which fruit is given as a summer example?",
    options: ["Amla", "Mango", "Jamun"],
    answer: 2,
    explain: "Jamun is the summer example in the textbook.",
  },
  {
    q: "What does Activity 4 ask you to do?",
    options: [
      "Buy every fruit in the market",
      "Observe elders selecting fruits and vegetables",
      "Grow a mango tree in class",
    ],
    answer: 1,
    explain:
      "Activity 4 asks learners to observe how elders select produce and write one thing they learn.",
  },
];

export default function FoodChoices() {
  const [selectedItem, setSelectedItem] = useState("mango");
  const [marketFilter, setMarketFilter] = useState("all");
  const [basket, setBasket] = useState([]);
  const [basketChecked, setBasketChecked] = useState(false);
  const [activeSeason, setActiveSeason] = useState("summer");
  const [activityOpen, setActivityOpen] = useState(false);
  const [diaryOpen, setDiaryOpen] = useState(false);
  const [marketObservation, setMarketObservation] = useState("");
  const [diaryFood, setDiaryFood] = useState("");
  const [diarySeason, setDiarySeason] = useState("");
  const [diaryMemory, setDiaryMemory] = useState("");
  const [savedActivity, setSavedActivity] = useState(false);
  const [savedDiary, setSavedDiary] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const item = marketItems.find((food) => food.id === selectedItem);
  const season = seasons.find((s) => s.id === activeSeason);

  const visibleItems = marketItems.filter(
    (food) => marketFilter === "all" || food.group === marketFilter,
  );

  const toggleBasket = (id) => {
    setBasket((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
    setBasketChecked(false);
  };

  const correctBasket = ["mango", "lychee", "amla", "jamun"].every((id) =>
    basket.includes(id),
  );

  const score = quizQuestions.filter(
    (q, index) => answers[index] === q.answer,
  ).length;

  return (
    <div className="food-choice-lab">
      {/* HERO */}
      <section className="fc-hero">
        <div className="fc-hero-text">
          <span className="fc-eyebrow">
            CHAPTER 3 · FOOD DETECTIVE CASE FILE 04
          </span>
          <h2>Food Choices &amp; Seasonal Foods</h2>
          <p>
            Step into a colourful food market! Discover how families choose
            fruits and vegetables, why local food is special, and why seasonal
            fruits are worth waiting for.
          </p>
          <div className="fc-hero-stamps">
            <span>🧺 Market explorer</span>
            <span>🌱 Season tracker</span>
            <span>📖 Food diary</span>
          </div>
        </div>

        <div className="fc-hero-scene">
          <div className="fc-sun">☀️</div>
          <div className="fc-market-awning">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="fc-market-sign">FRESH FROM THE MARKET</div>
          <div className="fc-market-crates">
            <span>🥭</span>
            <span>🍅</span>
            <span>🥬</span>
            <span>🍌</span>
          </div>
          <div className="fc-market-person">🧑‍🌾</div>
          <div className="fc-market-basket">🧺</div>
          <span className="fc-floating-fruit fruit-a">🍊</span>
          <span className="fc-floating-fruit fruit-b">🍇</span>
          <span className="fc-floating-fruit fruit-c">🍃</span>
          <div className="fc-market-ground" />
        </div>
      </section>

      {/* POPUP BUTTONS */}
      <section className="fc-tools">
        <div>
          <span className="fc-eyebrow">YOUR DETECTIVE TOOLKIT</span>
          <h3>Ready for a real-world mission?</h3>
        </div>
        <div className="fc-tool-buttons">
          <button onClick={() => setActivityOpen(true)}>🧺 Activity 4</button>
          <button onClick={() => setDiaryOpen(true)}>
            📔 My Food, My Pride
          </button>
        </div>
      </section>

      {/* ACTIVITY 4 */}
      {activityOpen && (
        <div
          className="fc-modal-backdrop"
          onClick={() => setActivityOpen(false)}
        >
          <div className="fc-modal" onClick={(e) => e.stopPropagation()}>
            <button className="fc-close" onClick={() => setActivityOpen(false)}>
              ×
            </button>
            <span className="fc-modal-icon">🧺</span>
            <span className="fc-eyebrow">TEXTBOOK · ACTIVITY 4</span>
            <h3>Go on a market visit!</h3>
            <p>
              Do you ever accompany your elders when they buy fruits and
              vegetables? During a visit, observe how they select them. Write
              one thing you learnt from your shopping trip as
              <strong> Finding #9</strong>, just like Disha.
            </p>
            <div className="fc-activity-steps">
              <div>
                <b>01</b>
                <span>Go with an elder</span>
                <small>Visit a fruit or vegetable market together.</small>
              </div>
              <div>
                <b>02</b>
                <span>Observe carefully</span>
                <small>Notice how they examine and choose produce.</small>
              </div>
              <div>
                <b>03</b>
                <span>Record your finding</span>
                <small>Write one useful thing you learnt.</small>
              </div>
            </div>
            <label>My Finding #9</label>
            <textarea
              rows={3}
              value={marketObservation}
              onChange={(e) => {
                setMarketObservation(e.target.value);
                setSavedActivity(false);
              }}
              placeholder="Today I went to the market with... I noticed that..."
            />
            <button
              className="fc-primary"
              disabled={!marketObservation.trim()}
              onClick={() => setSavedActivity(true)}
            >
              Save my finding
            </button>
            {savedActivity && (
              <div className="fc-success">
                ✓ Finding #9 added to your detective diary!
              </div>
            )}
            <small className="fc-modal-footnote">
              Try this activity with a parent, grandparent or another trusted
              elder.
            </small>
          </div>
        </div>
      )}

      {/* FOOD PRIDE DIARY */}
      {diaryOpen && (
        <div className="fc-modal-backdrop" onClick={() => setDiaryOpen(false)}>
          <div className="fc-modal" onClick={(e) => e.stopPropagation()}>
            <button className="fc-close" onClick={() => setDiaryOpen(false)}>
              ×
            </button>
            <span className="fc-modal-icon">📔</span>
            <span className="fc-eyebrow">MY FOOD, MY PRIDE</span>
            <h3>Tell us about a food from your family!</h3>
            <p>
              Disha learnt that food traditions are passed from one generation
              to another. Add a food that is special in your family or region.
            </p>
            <label>Food name</label>
            <input
              value={diaryFood}
              onChange={(e) => {
                setDiaryFood(e.target.value);
                setSavedDiary(false);
              }}
              placeholder="e.g. Puran poli, poha, mango..."
            />
            <label>When do you enjoy it?</label>
            <input
              value={diarySeason}
              onChange={(e) => {
                setDiarySeason(e.target.value);
                setSavedDiary(false);
              }}
              placeholder="e.g. Summer, winter, festivals..."
            />
            <label>Who introduced it to you or how is it special?</label>
            <textarea
              rows={3}
              value={diaryMemory}
              onChange={(e) => {
                setDiaryMemory(e.target.value);
                setSavedDiary(false);
              }}
              placeholder="My family makes this food because..."
            />
            <button
              className="fc-primary"
              disabled={!diaryFood.trim()}
              onClick={() => setSavedDiary(true)}
            >
              Save my food story
            </button>
            {savedDiary && (
              <div className="fc-success">
                ✓ Your family food story is saved in this lesson!
              </div>
            )}
          </div>
        </div>
      )}

      {/* MARKET EXPLORER */}
      <section className="fc-section">
        <div className="fc-heading">
          <span className="fc-eyebrow">01 · EXPLORE THE MARKET</span>
          <h3>Welcome to Disha's food market!</h3>
          <p>Tap an item on the market shelf to discover its story.</p>
        </div>

        <div className="fc-market-layout">
          <div className="fc-market-board">
            <div className="fc-market-board-top">
              <span>🍃 THE FRESH PICK MARKET</span>
              <span>OPEN TODAY</span>
            </div>
            <div className="fc-market-filter">
              {[
                ["all", "All stalls"],
                ["fruit", "🍎 Fruits"],
                ["vegetable", "🥕 Vegetables"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={marketFilter === id ? "active" : ""}
                  onClick={() => setMarketFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="fc-produce-grid">
              {visibleItems.map((food) => (
                <button
                  key={food.id}
                  className={`fc-produce ${food.color} ${selectedItem === food.id ? "selected" : ""}`}
                  onClick={() => setSelectedItem(food.id)}
                >
                  <span className="fc-produce-emoji">{food.emoji}</span>
                  <strong>{food.name}</strong>
                  <small>{food.clue}</small>
                </button>
              ))}
            </div>
            <div className="fc-market-counter">
              Tap a fruit or vegetable to inspect it ✦
            </div>
          </div>

          <div className="fc-inspection-card">
            <span className="fc-eyebrow">MARKET INSPECTION</span>
            <div className="fc-inspection-art">{item.emoji}</div>
            <span className="fc-inspection-tag">{item.clue}</span>
            <h4>{item.name}</h4>
            <p>{item.detail}</p>
            <div className="fc-inspection-tip">
              <span>🔎</span>
              <div>
                <strong>Detective question</strong>
                <small>
                  What would you observe or ask an elder before choosing this
                  item at your local market?
                </small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LOCAL FOOD */}
      <section className="fc-local-section">
        <div className="fc-local-illustration">
          <div className="fc-local-sun">☀️</div>
          <div className="fc-local-road">〰️〰️〰️</div>
          <div className="fc-local-home">🏡</div>
          <div className="fc-local-mango">🥭</div>
          <div className="fc-local-spark">✦</div>
        </div>
        <div className="fc-local-copy">
          <span className="fc-eyebrow">02 · LOCAL FOOD, FRESH FOOD</span>
          <h3>Why did Appa love local mangoes?</h3>
          <p>
            Appa said that local mangoes are so fresh because they do not have
            to travel far to reach us.
          </p>
          <div className="fc-local-journey">
            <div>
              <span>🥭</span>
              <strong>Local mango</strong>
              <small>Does not travel far</small>
            </div>
            <div className="fc-journey-arrow">→</div>
            <div>
              <span>🏠</span>
              <strong>Your home</strong>
              <small>Fresh from nearby</small>
            </div>
          </div>
          <div className="fc-fact-strip">
            💡 Local food can reach us after a shorter journey. Ask your family
            which fruits and vegetables are grown near your home.
          </div>
        </div>
      </section>

      {/* SEASON EXPLORER */}
      <section className="fc-section">
        <div className="fc-heading">
          <span className="fc-eyebrow">03 · THE SEASONAL FOOD CALENDAR</span>
          <h3>Every season has its own special taste!</h3>
          <p>
            Choose a season and discover the examples from Disha's textbook.
          </p>
        </div>
        <div className="fc-season-tabs">
          {seasons.map((s) => (
            <button
              key={s.id}
              className={`${s.color} ${activeSeason === s.id ? "active" : ""}`}
              onClick={() => setActiveSeason(s.id)}
            >
              <span>{s.emoji}</span>
              {s.title}
            </button>
          ))}
        </div>
        <div className={`fc-season-scene ${season.color}`}>
          <div className="fc-season-weather">{season.emoji}</div>
          <div className="fc-season-content">
            <span className="fc-eyebrow">SEASON SPOTLIGHT</span>
            <h4>{season.title}</h4>
            <p>{season.fact}</p>
            <div className="fc-season-foods">
              {season.foods.map((food) => (
                <span key={food}>{food}</span>
              ))}
            </div>
            <div className="fc-season-question">💭 {season.prompt}</div>
          </div>

          <div className="fc-season-decor">
            {activeSeason === "summer"
              ? "🫐"
              : activeSeason === "winter"
                ? "🟢"
                : "🍒"}
          </div>
        </div>
        <div className="fc-waiting-note">
          <span>⏳</span>
          <div>
            <strong>The joy of waiting!</strong>
            <p>
              Seasonal fruits may not be available all year. Waiting for them
              can make eating and sharing them even more joyful.
            </p>
          </div>
        </div>
      </section>

      {/* BASKET GAME */}
      <section className="fc-basket-game">
        <div className="fc-heading">
          <span className="fc-eyebrow">04 · BUILD YOUR SEASONAL BASKET</span>
          <h3>Can you find Disha's four food clues?</h3>
          <p>
            Select all four foods mentioned in the textbook's seasonal and local
            food examples.
          </p>
        </div>
        <div className="fc-basket-area">
          <div className="fc-basket-visual">
            <div className="fc-basket-count">{basket.length}/4</div>
            <div className="fc-basket-emoji">🧺</div>
            <div className="fc-basket-items">
              {basket.map((id) => {
                const food = marketItems.find((f) => f.id === id);
                return <span key={id}>{food.emoji}</span>;
              })}
            </div>
            <strong>Your discovery basket</strong>
          </div>
          <div className="fc-basket-choices">
            {marketItems
              .filter((f) =>
                [
                  "mango",
                  "lychee",
                  "amla",
                  "jamun",
                  "tomato",
                  "carrot",
                ].includes(f.id),
              )
              .map((food) => (
                <button
                  key={food.id}
                  className={basket.includes(food.id) ? "picked" : ""}
                  onClick={() => toggleBasket(food.id)}
                >
                  <span>{food.emoji}</span>
                  {food.name}
                  <i>{basket.includes(food.id) ? "✓" : "+"}</i>
                </button>
              ))}
          </div>
        </div>
        <button className="fc-primary" onClick={() => setBasketChecked(true)}>
          Check my basket →
        </button>
        {basketChecked && (
          <div className={`fc-feedback ${correctBasket ? "good" : "retry"}`}>
            <strong>
              {correctBasket
                ? "🌟 Market detective badge earned!"
                : "🔎 Look for all four clues!"}
            </strong>
            <p>
              {correctBasket
                ? "You found local mangoes, lychee, winter amla and summer jamun. Great detective work!"
                : "Find the local mango, lychee, amla and jamun. You can select or unselect items and try again."}
            </p>
          </div>
        )}
      </section>

      {/* REGION CHALLENGE */}
      <section className="fc-region-challenge">
        <div className="fc-region-icon">🗺️</div>
        <div>
          <span className="fc-eyebrow">05 · YOUR REGION, YOUR FOOD</span>
          <h3>Food detectives explore their own neighbourhood!</h3>
          <p>
            The textbook asks you to name three seasonal fruits or vegetables
            from your region. Examples given are amla in winter and jamun in
            summer. What grows or is commonly enjoyed where you live?
          </p>
          <button onClick={() => setDiaryOpen(true)}>
            ✍️ Add my regional food story
          </button>
        </div>
      </section>

      {/* QUIZ */}
      <section className="fc-quiz">
        <span className="fc-eyebrow">
          FINAL CASE FILE · TEST YOUR KNOWLEDGE
        </span>
        <h3>The Seasonal Food Detective Quiz</h3>
        <p>Five clues. Five questions. Can you solve the case?</p>
        {quizQuestions.map((q, index) => (
          <div className="fc-question" key={index}>
            <strong>
              {index + 1}. {q.q}
            </strong>
            <div className="fc-answer-options">
              {q.options.map((option, optionIndex) => (
                <button
                  key={option}
                  className={answers[index] === optionIndex ? "chosen" : ""}
                  onClick={() => {
                    setAnswers((old) => ({ ...old, [index]: optionIndex }));
                    setSubmitted(false);
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
            {submitted && (
              <div
                className={`fc-explanation ${answers[index] === q.answer ? "right" : "wrong"}`}
              >
                {answers[index] === q.answer
                  ? "✓ Correct! "
                  : `Correct answer: ${q.options[q.answer]}. `}
                {q.explain}
              </div>
            )}
          </div>
        ))}
        <div className="fc-quiz-actions">
          <button
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
          >
            ↻ Reset
          </button>
          <button
            className="fc-primary"
            disabled={Object.keys(answers).length !== quizQuestions.length}
            onClick={() => setSubmitted(true)}
          >
            Submit answers →
          </button>
        </div>
        {submitted && (
          <div className="fc-quiz-result">
            <span>{score === 5 ? "🏆" : "🌟"}</span>
            <strong>You scored {score}/5!</strong>
            <p>
              {score === 5
                ? "Case solved! You are a seasonal food expert."
                : "Read the clues and explanations, then try again!"}
            </p>
          </div>
        )}
      </section>

      {/* TAKEAWAY */}
      <section className="fc-takeaway">
        <span>🌻</span>
        <div>
          <span className="fc-eyebrow">DISH A'S FINDING #9</span>
          <h3>Fruits taste best when they are eaten in their season.</h3>
          <p>
            Waiting for seasonal fruits increases the joy. Local produce can be
            fresh because it does not need to travel far. Observe, learn from
            elders, and celebrate the food traditions of your region!
          </p>
        </div>
      </section>
      <footer className="fc-footer">
        THE MYSTERY OF FOOD · CASE FILE 04
        <strong>Discover your food. Celebrate your season. 🧺</strong>
      </footer>
    </div>
  );
}
