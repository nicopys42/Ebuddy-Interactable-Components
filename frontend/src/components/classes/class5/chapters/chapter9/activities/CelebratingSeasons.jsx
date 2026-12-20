import React, { useEffect, useState } from "react";
import "./CelebratingSeasons.css";

const stages = [
  "Festival of Seasons",
  "Songs of Nature",
  "Crops and Seasons",
  "Festival Match",
  "Season Celebration",
];

const crops = [
  {
    name: "Summer crops",
    season: "Summer",
    detail: "Crops that grow best in the heat of summer.",
    type: "summer",
  },
  {
    name: "Winter crops",
    season: "Winter",
    detail: "Crops that grow best in winter.",
    type: "winter",
  },
  {
    name: "Rainy-season crops",
    season: "Monsoon",
    detail: "Crops planted during rainy seasons because they need more water.",
    type: "rain",
  },
];

const festivals = [
  {
    name: "Pongal and Makar Sankranti",
    answer: "Winter",
    clue: "A harvest and new-year celebration.",
  },
  {
    name: "Holi",
    answer: "Spring",
    clue: "Celebrate the season when flowers bloom.",
  },
  {
    name: "Diwali",
    answer: "Autumn",
    clue: "Celebrated after crops are harvested.",
  },
  {
    name: "Baisakhi, Gudi Padwa, Vishu and Rongali Bihu",
    answer: "New Year and harvest festival",
    clue: "Festivals associated with the new year and harvest.",
  },
];

const options = ["Spring", "Autumn", "New Year and harvest festival", "Winter"];

export default function CelebratingSeasons() {
  const [stage, setStage] = useState(0);
  const [seconds, setSeconds] = useState(45);
  const [paused, setPaused] = useState(false);
  const [song, setSong] = useState("");
  const [cropAnswers, setCropAnswers] = useState({});
  const [festivalAnswers, setFestivalAnswers] = useState({});
  const [showFestival, setShowFestival] = useState(false);
  const [reflection, setReflection] = useState("");
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (paused || completed) return;

    const timer = setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          setStage((old) => {
            if (old >= stages.length - 1) {
              setCompleted(true);
              return old;
            }
            return old + 1;
          });
          return 45;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, completed]);

  useEffect(() => {
    setSeconds(45);
    setPaused(false);
  }, [stage]);

  const goToStage = (next) => {
    const safe = Math.max(0, Math.min(next, stages.length - 1));
    setStage(safe);
    setCompleted(false);
  };

  const correctCrops = Object.keys(cropAnswers).filter(
    (key) => cropAnswers[key] === crops[Number(key)].season,
  ).length;

  const correctFestivals = festivals.filter(
    (item, index) => festivalAnswers[index] === item.answer,
  ).length;

  const allCropsDone = Object.keys(cropAnswers).length === crops.length;
  const allFestivalsDone =
    Object.keys(festivalAnswers).length === festivals.length;

  const restart = () => {
    setStage(0);
    setSeconds(45);
    setPaused(false);
    setSong("");
    setCropAnswers({});
    setFestivalAnswers({});
    setShowFestival(false);
    setReflection("");
    setCompleted(false);
  };

  return (
    <div className="cs-experience">
      <div className="cs-topbar">
        <div>
          <span className="cs-eyebrow">CHAPTER 09 · RHYTHMS OF NATURE</span>
          <h2>Celebrating Seasons</h2>
          <p>
            Discover how seasons bring songs, crops and celebrations into our
            lives.
          </p>
        </div>
        <div className="cs-timer">
          <span className="cs-timer-icon" />
          <div>
            <small>LEARNING TIMER</small>
            <strong>00:{String(seconds).padStart(2, "0")}</strong>
          </div>
          <button onClick={() => setPaused(!paused)}>
            {paused ? "Resume" : "Pause"}
          </button>
        </div>
      </div>

      <div className="cs-progress">
        <div className="cs-progress-line">
          <span style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
        </div>
        <div className="cs-progress-label">
          <span>YOUR SEASONAL JOURNEY</span>
          <strong>
            {stage + 1} / {stages.length}
          </strong>
        </div>
      </div>

      <div className="cs-stage-nav">
        {stages.map((name, index) => (
          <button
            key={name}
            className={stage === index ? "active" : stage > index ? "done" : ""}
            onClick={() => goToStage(index)}
          >
            <span>{index + 1}</span>
            {name}
          </button>
        ))}
      </div>

      {stage === 0 && (
        <section className="cs-stage">
          <div className="cs-festival-hero">
            <div className="cs-festival-sky">
              <div className="cs-festival-sun" />
              <div className="cs-festival-cloud cloud-one" />
              <div className="cs-festival-cloud cloud-two" />
              <div className="cs-festival-lights">
                {Array.from({ length: 7 }).map((_, i) => (
                  <i key={i} />
                ))}
              </div>
              <div className="cs-festival-ground" />
              <div className="cs-rangoli">
                <div className="cs-rangoli-ring ring-one" />
                <div className="cs-rangoli-ring ring-two" />
                <div className="cs-rangoli-center" />
                {Array.from({ length: 8 }).map((_, i) => (
                  <i
                    key={i}
                    style={{
                      transform: `rotate(${i * 45}deg) translateY(-43px)`,
                    }}
                  />
                ))}
              </div>
              <div className="cs-diya diya-left">
                <i />
              </div>
              <div className="cs-diya diya-right">
                <i />
              </div>
              <div className="cs-festival-banner">A season to celebrate</div>
              <div className="cs-confetti">
                {Array.from({ length: 18 }).map((_, i) => (
                  <i key={i} />
                ))}
              </div>
            </div>
          </div>

          <div className="cs-content">
            <span className="cs-kicker">DISCOVER</span>
            <h3>Every season brings something special!</h3>
            <p>
              Many festivals in India are connected with seasons. Farmers grow
              different crops in different seasons, and people celebrate these
              special times in different ways.
            </p>
            <div className="cs-fact">
              <span className="cs-fact-mark">i</span>
              <div>
                <strong>Do you know?</strong>
                <p>
                  Many songs in India are associated with different seasons.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="cs-stage">
          <div className="cs-content">
            <span className="cs-kicker">LISTEN · DISCOVER · SHARE</span>
            <h3>Songs that celebrate seasons</h3>
            <p>
              In India, we have many songs associated with seasons. Do you know
              any? Find out some songs and share them with your class.
            </p>
          </div>
          <div className="cs-song-scene">
            <div className="cs-song-sun" />
            <div className="cs-song-hill hill-one" />
            <div className="cs-song-hill hill-two" />
            <div className="cs-song-notes">
              {Array.from({ length: 9 }).map((_, i) => (
                <i key={i}>♪</i>
              ))}
            </div>
            <div className="cs-song-grass" />
            <div className="cs-song-bird bird-one" />
            <div className="cs-song-bird bird-two" />
          </div>
          <div className="cs-content">
            <h4>Have you heard a seasonal song?</h4>
            <div className="cs-choice-grid">
              {[
                "A song about rain",
                "A song about spring",
                "A song about harvest",
                "A song about winter",
              ].map((item) => (
                <button
                  key={item}
                  className={song === item ? "selected" : ""}
                  onClick={() => setSong(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            {song && (
              <div className="cs-feedback">
                Wonderful! Ask your family or teacher to help you find a song
                associated with that season.
              </div>
            )}
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="cs-stage">
          <div className="cs-content">
            <span className="cs-kicker">FARMER'S FIELD GAME</span>
            <h3>Which season is right for these crops?</h3>
            <p>
              Farmers grow different crops in different seasons. Some crops grow
              best in winter, some in summer, and some are planted during rainy
              seasons because they need more water.
            </p>
          </div>
          <div className="cs-field-scene">
            <div className="cs-field-sun" />
            <div className="cs-field-cloud" />
            <div className="cs-field-row">
              {Array.from({ length: 8 }).map((_, i) => (
                <i key={i} />
              ))}
            </div>
            <div className="cs-field-row second">
              {Array.from({ length: 8 }).map((_, i) => (
                <i key={i} />
              ))}
            </div>
          </div>
          <div className="cs-crop-grid">
            {crops.map((crop, index) => (
              <div className="cs-crop-card" key={crop.name}>
                <div className={`cs-crop-illustration ${crop.type}`}>
                  <span className="cs-crop-stem" />
                  <span className="cs-crop-leaf leaf-a" />
                  <span className="cs-crop-leaf leaf-b" />
                  <span className="cs-crop-head" />
                </div>
                <h4>{crop.name}</h4>
                <p>{crop.detail}</p>
                <select
                  value={cropAnswers[index] || ""}
                  onChange={(e) =>
                    setCropAnswers({ ...cropAnswers, [index]: e.target.value })
                  }
                >
                  <option value="">Choose the season</option>
                  {["Summer", "Winter", "Monsoon"].map((season) => (
                    <option key={season} value={season}>
                      {season}
                    </option>
                  ))}
                </select>
                {cropAnswers[index] && (
                  <small
                    className={
                      cropAnswers[index] === crop.season
                        ? "correct"
                        : "try-again"
                    }
                  >
                    {cropAnswers[index] === crop.season
                      ? "Correct! Well done."
                      : "Try again. Read the clue."}
                  </small>
                )}
              </div>
            ))}
          </div>
          <div className="cs-score">
            {allCropsDone
              ? `${correctCrops} of 3 correct`
              : "Complete all three crop matches to continue."}
          </div>
        </section>
      )}

      {stage === 3 && (
        <section className="cs-stage">
          <div className="cs-content">
            <span className="cs-kicker">FESTIVAL MATCH CHALLENGE</span>
            <h3>Match each festival with its season!</h3>
            <p>
              Read the clues and choose the correct season or description. Each
              festival has a connection with the changing seasons.
            </p>
          </div>

          <div className="cs-festival-scene">
            <div className="cs-festival-moon" />
            <div className="cs-festival-houses">
              <i />
              <i />
              <i />
            </div>
            <div className="cs-festival-diyas">
              {Array.from({ length: 5 }).map((_, i) => (
                <i key={i}>
                  <b />
                </i>
              ))}
            </div>
            <div className="cs-festival-rangoli" />
            <div className="cs-festival-sparkles">
              {Array.from({ length: 12 }).map((_, i) => (
                <i key={i} />
              ))}
            </div>
          </div>

          <div className="cs-festival-list">
            {festivals.map((festival, index) => (
              <div className="cs-match-row" key={festival.name}>
                <div className="cs-match-festival">
                  <strong>{festival.name}</strong>
                  <small>{festival.clue}</small>
                </div>
                <select
                  value={festivalAnswers[index] || ""}
                  onChange={(e) =>
                    setFestivalAnswers({
                      ...festivalAnswers,
                      [index]: e.target.value,
                    })
                  }
                >
                  <option value="">Choose a match</option>
                  {options.map((option) => (
                    <option value={option} key={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {festivalAnswers[index] && (
                  <span
                    className={
                      festivalAnswers[index] === festival.answer
                        ? "cs-match-correct"
                        : "cs-match-wrong"
                    }
                  >
                    {festivalAnswers[index] === festival.answer ? "✓" : "↻"}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="cs-score">
            {allFestivalsDone
              ? `${correctFestivals} of 4 matches correct`
              : "Keep matching. You can change your answers anytime."}
          </div>
          <button
            className="cs-reveal-button"
            onClick={() => setShowFestival(!showFestival)}
          >
            {showFestival ? "Hide festival answers" : "Show learning clues"}
          </button>
          {showFestival && (
            <div className="cs-feedback">
              Pongal and Makar Sankranti – Winter. Holi – Spring. Diwali –
              Autumn. Baisakhi, Gudi Padwa, Vishu and Rongali Bihu – New year
              and harvest festival.
            </div>
          )}
        </section>
      )}

      {stage === 4 && (
        <section className="cs-stage">
          <div className="cs-content">
            <span className="cs-kicker">YOUR SEASONAL STORY</span>
            <h3>Every season has its own magic.</h3>
            <p>
              Seasons shape how plants grow, how animals live, what people eat,
              what they wear and what they do. From the crops we harvest to the
              festivals we celebrate, seasons give rhythm to our lives.
            </p>
          </div>

          <div className="cs-celebration-scene">
            <div className="cs-celebration-sun" />
            <div className="cs-celebration-mountain" />
            <div className="cs-celebration-ground" />
            <div className="cs-celebration-arch">
              <span />
              <span />
              <span />
            </div>
            <div className="cs-celebration-people">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="cs-celebration-petals">
              {Array.from({ length: 15 }).map((_, i) => (
                <i key={i} />
              ))}
            </div>
          </div>

          <div className="cs-content">
            <h4>Think and share</h4>
            <label className="cs-reflection-label">
              What is your favourite season and why?
            </label>
            <textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Write or tell your teacher about your favourite season..."
              rows={3}
            />
            <div className="cs-fact">
              <span className="cs-fact-mark">i</span>
              <div>
                <strong>Remember</strong>
                <p>
                  Seasons remind us that change is natural and necessary.
                  Understanding seasons helps us understand the cycles of life.
                </p>
              </div>
            </div>
          </div>
          <button
            className="cs-finish-button"
            onClick={() => setCompleted(true)}
          >
            Complete celebration
          </button>
        </section>
      )}

      {completed && (
        <div className="cs-complete">
          <div className="cs-complete-art">
            <div className="cs-complete-sun" />
            <div className="cs-complete-rangoli" />
            <div className="cs-complete-petals">
              {Array.from({ length: 20 }).map((_, i) => (
                <i key={i} />
              ))}
            </div>
          </div>
          <span>LEARNING JOURNEY COMPLETE</span>
          <h3>You celebrated the seasons!</h3>
          <p>
            You explored seasonal songs, crops, festivals and the special
            changes that make every season unique.
          </p>
          <button onClick={restart}>Explore again</button>
        </div>
      )}

      {!completed && (
        <div className="cs-navigation">
          <button disabled={stage === 0} onClick={() => goToStage(stage - 1)}>
            Previous
          </button>
          <span>
            STAGE {stage + 1} OF {stages.length}
          </span>
          <button
            onClick={() => {
              if (stage === 2 && !allCropsDone) {
                setPaused(true);
                return;
              }
              if (stage === 3 && !allFestivalsDone) {
                setPaused(true);
                return;
              }
              if (stage === stages.length - 1) {
                setCompleted(true);
              } else {
                goToStage(stage + 1);
              }
            }}
          >
            {stage === stages.length - 1 ? "Finish" : "Next"}
          </button>
        </div>
      )}
    </div>
  );
}
