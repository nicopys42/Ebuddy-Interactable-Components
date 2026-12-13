
import React, { useMemo, useState } from "react";
import "./WasteManagement.css";

const wasteItems = [
  // Wet waste — green bin
  { id: 1, name: "Banana peel", emoji: "🍌", type: "wet", hint: "Fruit peels are wet waste." },
  { id: 2, name: "Apple core", emoji: "🍎", type: "wet", hint: "Leftover fruit is wet waste." },
  { id: 3, name: "Vegetable peels", emoji: "🥕", type: "wet", hint: "Vegetable peels are wet waste." },
  { id: 4, name: "Leftover rice", emoji: "🍚", type: "wet", hint: "Leftover food is wet waste." },
  { id: 5, name: "Tea leaves", emoji: "🍵", type: "wet", hint: "Used tea leaves are wet waste." },
  { id: 6, name: "Flower petals", emoji: "🌺", type: "wet", hint: "Natural flower waste is wet waste." },
  { id: 7, name: "Stale bread", emoji: "🍞", type: "wet", hint: "Uneaten food is wet waste." },
  { id: 8, name: "Eggshells", emoji: "🥚", type: "wet", hint: "Eggshells are kitchen waste." },
  { id: 9, name: "Leftover chapati", emoji: "🫓", type: "wet", hint: "Leftover food belongs in wet waste." },
  { id: 10, name: "Fruit scraps", emoji: "🍊", type: "wet", hint: "Fruit scraps are wet waste." },

  // Dry waste — blue bin
  { id: 11, name: "Chips packet", emoji: "🥔", type: "dry", hint: "A used snack wrapper is dry waste." },
  { id: 12, name: "Candy wrapper", emoji: "🍬", type: "dry", hint: "A candy wrapper is dry waste." },
  { id: 13, name: "Broken pencil", emoji: "✏️", type: "dry", hint: "A broken pencil is dry waste." },
  { id: 14, name: "Eraser", emoji: "🧽", type: "dry", hint: "An old eraser is dry waste." },
  { id: 15, name: "Plastic straw", emoji: "🥤", type: "dry", hint: "A used straw is dry waste." },
  { id: 16, name: "Foil wrapper", emoji: "✨", type: "dry", hint: "A used foil wrapper is dry waste." },
  { id: 17, name: "Broken crayon", emoji: "🖍️", type: "dry", hint: "A broken crayon is dry waste." },
  { id: 18, name: "Used tissue", emoji: "🧻", type: "dry", hint: "A used tissue is dry waste." },
  { id: 19, name: "Plastic packaging", emoji: "📦", type: "dry", hint: "Non-recyclable packaging goes with dry waste." },
  { id: 20, name: "Broken toy piece", emoji: "🧸", type: "dry", hint: "A broken, unusable toy piece is dry waste." },

  // Items for recycler
  { id: 21, name: "Old newspaper", emoji: "📰", type: "recycler", hint: "Keep old newspapers aside for a paper recycler." },
  { id: 22, name: "Cardboard box", emoji: "📦", type: "recycler", hint: "Clean cardboard can be collected for recycling." },
  { id: 23, name: "Glass bottle", emoji: "🍾", type: "recycler", hint: "A clean glass bottle may be collected by a recycler." },
  { id: 24, name: "Metal can", emoji: "🥫", type: "recycler", hint: "Metal cans can be given to a suitable recycler." },
  { id: 25, name: "Plastic bottle", emoji: "🧴", type: "recycler", hint: "A clean plastic bottle may be collected for recycling." },
  { id: 26, name: "Old magazine", emoji: "📖", type: "recycler", hint: "Old magazines can be collected with paper for recycling." },
  { id: 27, name: "Clean paper sheets", emoji: "📄", type: "recycler", hint: "Clean paper can be collected for recycling." },
  { id: 28, name: "Metal lid", emoji: "🥫", type: "recycler", hint: "Metal lids may be accepted by metal recyclers." },
  { id: 29, name: "Old textbook", emoji: "📚", type: "recycler", hint: "Old books can be passed on or given to a paper recycler." },
  { id: 30, name: "Clean glass jar", emoji: "🫙", type: "recycler", hint: "A clean glass jar may be collected for recycling." },
];

const bins = [
  {
    id: "wet",
    name: "Wet Waste",
    color: "green",
    emoji: "🌱",
    description: "Food scraps and natural waste",
    action: "Put in green bin",
  },
  {
    id: "dry",
    name: "Dry Waste",
    color: "blue",
    emoji: "📦",
    description: "Other dry, non-recyclable waste",
    action: "Put in blue bin",
  },
  {
    id: "recycler",
    name: "Items for Recycler",
    color: "orange",
    emoji: "♻️",
    description: "Useful materials kept aside",
    action: "Keep for recycler",
  },
];

const missions = [
  {
    title: "Use only what you need",
    text: "Take only as much paper, food and other things as you really need.",
    emoji: "🎯",
    tag: "REDUCE",
    color: "reduce",
  },
  {
    title: "Give things another life",
    text: "Reuse useful items instead of throwing them away. A jar can store small things!",
    emoji: "🔁",
    tag: "REUSE",
    color: "reuse",
  },
  {
    title: "Send useful materials for recycling",
    text: "Keep suitable materials aside so recyclers can collect and process them.",
    emoji: "♻️",
    tag: "RECYCLE",
    color: "recycle",
  },
];

function WasteManagement() {
  const [remaining, setRemaining] = useState(() => wasteItems);
  const [selected, setSelected] = useState(null);
  const [sorted, setSorted] = useState({ wet: 0, dry: 0, recycler: 0 });
  const [feedback, setFeedback] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [activeSection, setActiveSection] = useState("game");
  const [completedTasks, setCompletedTasks] = useState([]);
  const [showFinish, setShowFinish] = useState(false);

  const totalSorted = 30 - remaining.length;
  const progress = Math.round((totalSorted / wasteItems.length) * 100);

  const currentItem = useMemo(
    () => remaining.find((item) => item.id === selected),
    [remaining, selected]
  );

  function chooseItem(item) {
    setSelected(item.id);
    setFeedback(null);
  }

  function sortItem(binId) {
    if (!currentItem) {
      setFeedback({
        type: "notice",
        message: "First choose a waste card, then choose its correct place!",
      });
      return;
    }

    if (currentItem.type !== binId) {
      setMistakes((value) => value + 1);
      setFeedback({
        type: "wrong",
        message: `Not quite! ${currentItem.hint} Try again.`,
      });
      return;
    }

    setSorted((value) => ({ ...value, [binId]: value[binId] + 1 }));
    setRemaining((value) => value.filter((item) => item.id !== currentItem.id));
    setSelected(null);
    setFeedback({
      type: "correct",
      message: `Wonderful sorting! ${currentItem.name} is in the right place.`,
    });
  }

  function toggleTask(task) {
    setCompletedTasks((value) =>
      value.includes(task)
        ? value.filter((item) => item !== task)
        : [...value, task]
    );
  }

  function restartGame() {
    setRemaining(wasteItems);
    setSelected(null);
    setSorted({ wet: 0, dry: 0, recycler: 0 });
    setFeedback(null);
    setMistakes(0);
    setShowFinish(false);
    setActiveSection("game");
  }

  return (
    <div className="wm">
      <div className="wm-hero">
        <div className="wm-hero-copy">
          <span className="wm-eyebrow">CHAPTER 4 · TOPIC 2</span>
          <div className="wm-hero-title">
            <h1>Waste Warriors!</h1>
            <span className="wm-title-leaf">♻️</span>
          </div>
          <h2>The Great Clean Campus Challenge</h2>
          <p>
            Our school can be a cleaner, happier place. Learn how to reduce,
            reuse and recycle—and become a Waste Warrior!
          </p>
          <div className="wm-hero-stats">
            <span>🌍 Keep Earth happy</span>
            <span>🧤 Be a Waste Warrior</span>
          </div>
        </div>

        <div className="wm-hero-scene" aria-hidden="true">
          <div className="wm-sun">☀️</div>
          <div className="wm-cloud wm-cloud-one" />
          <div className="wm-cloud wm-cloud-two" />
          <div className="wm-scene-hill hill-back" />
          <div className="wm-scene-hill hill-front" />
          <div className="wm-character">
            <div className="wm-character-head">😊</div>
            <div className="wm-character-body">🦺</div>
            <div className="wm-character-bag">🧺</div>
          </div>
          <div className="wm-scene-bin bin-green">🌱</div>
          <div className="wm-scene-bin bin-blue">📦</div>
          <span className="wm-floating-leaf leaf-a">🍃</span>
          <span className="wm-floating-leaf leaf-b">🍀</span>
          <div className="wm-hero-ground" />
        </div>
      </div>

      <div className="wm-section-nav">
        <button
          className={activeSection === "game" ? "active" : ""}
          onClick={() => setActiveSection("game")}
        >
          <span>🎮</span> Sorting Game
        </button>
        <button
          className={activeSection === "learn" ? "active" : ""}
          onClick={() => setActiveSection("learn")}
        >
          <span>🌿</span> The 3Rs
        </button>
        <button
          className={activeSection === "missions" ? "active" : ""}
          onClick={() => setActiveSection("missions")}
        >
          <span>🕵️</span> Warrior Missions
        </button>
      </div>

      {activeSection === "game" && (
        <section className="wm-game">
          <div className="wm-game-heading">
            <div>
              <span className="wm-kicker">ACTIVITY 2 · SEGREGATION GAME</span>
              <h2>Sort it. Save it. Keep it clean!</h2>
              <p>
                Choose one card and send it to the correct bin. There are
                30 items to sort!
              </p>
            </div>
            <div className="wm-progress-card">
              <div className="wm-progress-top">
                <span>Campus clean-up</span>
                <strong>{progress}%</strong>
              </div>
              <div className="wm-progress-track">
                <div style={{ width: `${progress}%` }} />
              </div>
              <small>{totalSorted} of 30 items sorted</small>
            </div>
          </div>

          <div className="wm-game-layout">
            <div className="wm-items-panel">
              <div className="wm-panel-title">
                <div>
                  <span className="wm-step">STEP 1</span>
                  <h3>Pick a waste card</h3>
                </div>
                <span className="wm-card-count">{remaining.length} left</span>
              </div>

              {remaining.length > 0 ? (
                <div className="wm-item-grid">
                  {remaining.map((item) => (
                    <button
                      key={item.id}
                      className={`wm-item-card ${selected === item.id ? "selected" : ""}`}
                      onClick={() => chooseItem(item)}
                    >
                      <span className="wm-item-emoji">{item.emoji}</span>
                      <span>{item.name}</span>
                      {selected === item.id && <i>✓</i>}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="wm-all-sorted">
                  <div className="wm-trophy">🏆</div>
                  <h3>Campus cleaned!</h3>
                  <p>You sorted all 30 items. You are a true Waste Warrior!</p>
                  <button onClick={() => setShowFinish(true)}>
                    Celebrate my victory 🎉
                  </button>
                </div>
              )}

              {currentItem && (
                <div className="wm-selected-item">
                  <span className="wm-selected-icon">{currentItem.emoji}</span>
                  <div>
                    <small>YOUR SELECTED ITEM</small>
                    <strong>{currentItem.name}</strong>
                  </div>
                  <span className="wm-selected-arrow">➜</span>
                </div>
              )}

              {feedback && (
                <div className={`wm-feedback ${feedback.type}`}>
                  <span>
                    {feedback.type === "correct"
                      ? "🌟"
                      : feedback.type === "wrong"
                      ? "💡"
                      : "👆"}
                  </span>
                  {feedback.message}
                </div>
              )}
            </div>

            <div className="wm-bins-panel">
              <div className="wm-panel-title">
                <div>
                  <span className="wm-step">STEP 2</span>
                  <h3>Choose the right place</h3>
                </div>
              </div>
              <div className="wm-bin-list">
                {bins.map((bin) => (
                  <button
                    key={bin.id}
                    className={`wm-bin-card ${bin.color}`}
                    onClick={() => sortItem(bin.id)}
                  >
                    <span className="wm-bin-visual">
                      <span className="wm-bin-lid" />
                      <span className="wm-bin-icon">{bin.emoji}</span>
                    </span>
                    <span className="wm-bin-copy">
                      <strong>{bin.name}</strong>
                      <small>{bin.description}</small>
                      <em>{bin.action}</em>
                    </span>
                    <span className="wm-bin-count">{sorted[bin.id]}</span>
                  </button>
                ))}
              </div>
              <div className="wm-bin-tip">
                <span>💡</span>
                <p>
                  Remember: old newspapers and other useful recyclable items
                  are kept aside for recyclers instead of being mixed with
                  ordinary dry waste.
                </p>
              </div>
            </div>
          </div>

          <div className="wm-game-footer">
            <span>🌱 Every correctly sorted item makes a difference!</span>
            <button onClick={restartGame}>↻ Restart game</button>
          </div>
        </section>
      )}

      {activeSection === "learn" && (
        <section className="wm-learn">
          <div className="wm-section-heading">
            <span className="wm-kicker">THE SECRET TO LESS WASTE</span>
            <h2>Meet the Super 3Rs!</h2>
            <p>
              We can reduce waste by using only what we need, reusing things
              and not throwing away useful items.
            </p>
          </div>

          <div className="wm-three-rs">
            {missions.map((mission, index) => (
              <article className={`wm-r-card ${mission.color}`} key={mission.tag}>
                <div className="wm-r-number">0{index + 1}</div>
                <div className="wm-r-emoji">{mission.emoji}</div>
                <span>{mission.tag}</span>
                <h3>{mission.title}</h3>
                <p>{mission.text}</p>
                <div className="wm-r-decoration">{mission.emoji}</div>
              </article>
            ))}
          </div>

          <div className="wm-lesson-strip">
            <div className="wm-lesson-illustration">🧃 ➜ 🪴</div>
            <div>
              <h3>Useful things should not be thrown away!</h3>
              <p>
                A clean jar can be reused to store little things. A useful
                item can be passed on to someone else. Think before you throw!
              </p>
            </div>
          </div>

          <div className="wm-segregation-explainer">
            <div className="wm-explainer-art">🗑️</div>
            <div>
              <span className="wm-kicker">WHY DO WE SEPARATE WASTE?</span>
              <h3>Different waste needs different care.</h3>
              <p>
                Food peels and leftovers are wet waste. Other dry waste is
                kept separate. Some useful materials, such as old newspapers,
                are kept aside for traditional recyclers. Separating waste
                helps us manage it better and keep our surroundings clean.
              </p>
            </div>
          </div>
        </section>
      )}

      {activeSection === "missions" && (
        <section className="wm-missions">
          <div className="wm-section-heading">
            <span className="wm-kicker">BE A REAL-LIFE WASTE WARRIOR</span>
            <h2>Your school and home missions</h2>
            <p>
              Waste management is a team effort. Explore how it happens
              around you!
            </p>
          </div>

          <div className="wm-mission-grid">
            <article className="wm-mission-card">
              <div className="wm-mission-icon">🏫</div>
              <span className="wm-mission-label">MISSION 01</span>
              <h3>School Waste Detective</h3>
              <p>Explore how wet waste is managed in your school.</p>
              <div className="wm-task-list">
                {[
                  "Find where food waste is collected.",
                  "Look for separate wet and dry waste bins.",
                  "Notice whether students use the correct bins.",
                  "Find out what the school gives to recyclers.",
                ].map((task) => (
                  <label key={task} className="wm-task">
                    <input
                      type="checkbox"
                      checked={completedTasks.includes(task)}
                      onChange={() => toggleTask(task)}
                    />
                    <span className="wm-custom-check">✓</span>
                    <span>{task}</span>
                  </label>
                ))}
              </div>
            </article>

            <article className="wm-mission-card home">
              <div className="wm-mission-icon">🏡</div>
              <span className="wm-mission-label">MISSION 02</span>
              <h3>Home Waste Detective</h3>
              <p>Become a waste explorer at home with your family.</p>
              <div className="wm-task-list">
                {[
                  "Find out how wet waste is managed at home.",
                  "Notice how dry waste is kept.",
                  "Look for items set aside for recyclers.",
                  "Find out what different local recyclers collect.",
                ].map((task) => (
                  <label key={task} className="wm-task">
                    <input
                      type="checkbox"
                      checked={completedTasks.includes(task)}
                      onChange={() => toggleTask(task)}
                    />
                    <span className="wm-custom-check">✓</span>
                    <span>{task}</span>
                  </label>
                ))}
              </div>
            </article>
          </div>

          <div className="wm-people-card">
            <div className="wm-people-art">
              <span>🧑‍🔧</span>
              <span>🧹</span>
              <span>♻️</span>
            </div>
            <div className="wm-people-copy">
              <span className="wm-kicker">PEOPLE WHO HELP OUR PLANET</span>
              <h3>Every helper deserves respect!</h3>
              <p>
                Sanitation workers help keep our surroundings clean.
                Recyclers collect different useful materials and help them
                get reused or recycled. Their work is important. We can help
                by separating waste correctly, using bins and treating every
                worker with respect. This is called dignity of labour.
              </p>
              <div className="wm-people-actions">
                <div>
                  <strong>Invite a sanitation worker</strong>
                  <small>
                    With your teacher, invite a sanitation worker to share
                    about their work and challenges.
                  </small>
                </div>
                <div>
                  <strong>Meet a recycler</strong>
                  <small>
                    Ask your teacher to invite a recycler to explain what
                    they collect and where those items go.
                  </small>
                </div>
              </div>
            </div>
          </div>

          <div className="wm-safety-note">
            <span>🧤</span>
            <p>
              <strong>Remember:</strong> Do not touch unknown, sharp or dirty
              waste. Explore with a teacher or trusted adult. Let sanitation
              workers handle waste safely.
            </p>
          </div>
        </section>
      )}

      {showFinish && (
        <div className="wm-celebration-backdrop" onClick={() => setShowFinish(false)}>
          <div className="wm-celebration" onClick={(event) => event.stopPropagation()}>
            <div className="wm-confetti">🎉 🌟 🎊</div>
            <div className="wm-celebration-trophy">🏆</div>
            <span className="wm-kicker">MISSION ACCOMPLISHED</span>
            <h2>You are a Waste Warrior!</h2>
            <p>
              You sorted all 30 items and learned how to reduce, reuse and
              recycle. Keep your school and surroundings clean!
            </p>
            <div className="wm-score">
              <span><strong>30</strong> items sorted</span>
              <span><strong>{mistakes}</strong> tries to learn</span>
            </div>
            <button onClick={restartGame}>Play again ↻</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default WasteManagement;
