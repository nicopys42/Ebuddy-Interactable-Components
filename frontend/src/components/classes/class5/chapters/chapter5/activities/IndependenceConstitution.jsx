import React, { useState } from "react";
import "./IndependenceConstitution.css";

const schoolRules = [
  "Come to school on time.",
  "Listen when someone is speaking.",
  "Keep classrooms and surroundings clean.",
  "Take turns and respect others.",
  "Follow safety rules.",
];

const ruleChoices = [
  {
    title: "Everyone does whatever they want",
    description:
      "People may ignore one another, create unsafe situations and make it difficult for everyone to live together.",
    icon: "🌪️",
  },
  {
    title: "Everyone follows fair rules",
    description:
      "People know what is expected, can stay safer and can live and work together peacefully.",
    icon: "🤝",
  },
];

function IndependenceConstitution() {
  const [stage, setStage] = useState(0);
  const [timelineYear, setTimelineYear] = useState(1947);
  const [timelineExpanded, setTimelineExpanded] = useState(false);
  const [timelineAnswer, setTimelineAnswer] = useState("");
  const [showTimelineAnswer, setShowTimelineAnswer] = useState(false);
  const [ruleChoice, setRuleChoice] = useState(null);
  const [showRuleResult, setShowRuleResult] = useState(false);
  const [schoolEvents, setSchoolEvents] = useState("");
  const [rules, setRules] = useState(["", "", "", "", ""]);
  const [newRule, setNewRule] = useState("");
  const [showRuleSummary, setShowRuleSummary] = useState(false);
  const [popup, setPopup] = useState("");
  const [popupFactOpen, setPopupFactOpen] = useState(false);

  const stages = [
    "A free India",
    "Why rules matter",
    "The Constitution",
    "School connection",
    "My rulebook",
    "What I learned",
  ];

  const updateRule = (index, value) => {
    setRules((previous) =>
      previous.map((rule, i) => (i === index ? value : rule)),
    );
    setShowRuleSummary(false);
  };

  const nextStage = () =>
    setStage((previous) => Math.min(previous + 1, stages.length - 1));

  const previousStage = () => setStage((previous) => Math.max(previous - 1, 0));

  const restart = () => {
    setStage(0);
    setTimelineYear(1947);
    setRuleChoice(null);
    setShowRuleResult(false);
    setSchoolEvents("");
    setRules(["", "", "", "", ""]);
    setNewRule("");
    setShowRuleSummary(false);
    setPopup("");
  };

  const filledRules = rules.filter((rule) => rule.trim());

  return (
    <div className="ic">
      <div className="ic-topbar">
        <div>
          <span className="ic-eyebrow">YOUR LEARNING JOURNEY · 02</span>
          <h2>Independence Day and the Constitution</h2>
        </div>
        <div className="ic-date-stamp">
          <span>15</span>
          AUGUST
        </div>
      </div>

      <div className="ic-quick-facts">
        <button
          type="button"
          onClick={() => {
            setPopupFactOpen(false);
            setPopup("independence");
          }}
        >
          <span>🇮🇳</span> Do you know?
        </button>

        <button
          type="button"
          onClick={() => {
            setPopupFactOpen(false);
            setPopup("postal");
          }}
        >
          <span>📮</span> A surprising India fact
        </button>
      </div>

      <div className="ic-stage-nav">
        {stages.map((item, index) => (
          <button
            type="button"
            key={item}
            className={`${stage === index ? "active" : ""} ${
              stage > index ? "completed" : ""
            }`}
            onClick={() => setStage(index)}
          >
            <span>{stage > index ? "✓" : `0${index + 1}`}</span>
            <small>{item}</small>
          </button>
        ))}
      </div>

      <div className="ic-content" key={stage}>
        {stage === 0 && (
          <section className="ic-panel">
            <div className="ic-scene-label">SCENE 01 · A HISTORIC DAY</div>

            <div className="ic-independence-scene">
              <div className="ic-scene-sun">☀</div>
              <div className="ic-scene-stars">✦　✧　✦</div>

              <div className="ic-scene-banner">
                <span>INDIA</span>
                <strong>15 AUGUST 1947</strong>
                <small>A new chapter of freedom</small>
              </div>

              <div className="ic-scene-flag">
                <div />
                <div>
                  <span>☸</span>
                </div>
                <div />
              </div>

              <div className="ic-scene-crowd">
                {[
                  "#d88b68",
                  "#648d9d",
                  "#bd9b60",
                  "#9c7d9d",
                  "#829b71",
                  "#d28b65",
                ].map((color, i) => (
                  <i key={i} style={{ "--ic-person": color, "--ic-i": i }} />
                ))}
              </div>

              <div className="ic-scene-ground" />
            </div>

            <div className="ic-chip">LET'S TRAVEL BACK IN TIME</div>
            <h3>India becomes independent!</h3>
            <p>
              India became independent on <strong>15 August 1947</strong>.
              Before that, we were not free to take decisions ourselves. Many
              brave people struggled hard to make India free.
            </p>
            <p>
              We remember their contributions and celebrate our freedom every
              year on Independence Day.
            </p>

            <div className="ic-timeline">
              <div className="ic-time-heading">
                <div>
                  <span className="ic-time-kicker">TIME TRAVEL MODE</span>
                  <h4>Journey through India's history</h4>
                  <p>Choose a moment to discover what happened.</p>
                </div>
                <div className="ic-time-icon">⌛</div>
              </div>

              <div className="ic-time-track">
                <div className="ic-time-line" />
                <div
                  className={`ic-time-progress ${
                    timelineYear === 1950 ? "at-1950" : ""
                  }`}
                />
                <div
                  className={`ic-time-traveller ${
                    timelineYear === 1950 ? "at-1950" : ""
                  }`}
                >
                  🚀
                </div>

                {[1947, 1950].map((year) => (
                  <button
                    type="button"
                    key={year}
                    className={`ic-time-stop ${
                      timelineYear === year ? "selected" : ""
                    }`}
                    onClick={() => {
                      setTimelineYear(year);
                      setTimelineExpanded(false);
                      setTimelineAnswer("");
                      setShowTimelineAnswer(false);
                    }}
                  >
                    <span className="ic-time-node">
                      {timelineYear === year ? "✦" : ""}
                    </span>
                    <strong>{year}</strong>
                    <small>
                      {year === 1947 ? "A new beginning" : "A new chapter"}
                    </small>
                  </button>
                ))}
              </div>

              <div className="ic-time-event" key={timelineYear}>
                <div className="ic-time-event-top">
                  <span className="ic-time-event-icon">
                    {timelineYear === 1947 ? "🇮🇳" : "📖"}
                  </span>
                  <div>
                    <span className="ic-time-event-date">
                      {timelineYear === 1947
                        ? "15 AUGUST 1947"
                        : "26 JANUARY 1950"}
                    </span>
                    <h4>
                      {timelineYear === 1947
                        ? "India becomes independent!"
                        : "India begins following its Constitution"}
                    </h4>
                  </div>
                </div>

                <p>
                  {timelineYear === 1947
                    ? "India became independent. Before this, we were not free to take decisions ourselves."
                    : "India decided to follow its Constitution, a special book of rules for the country."}
                </p>

                <button
                  type="button"
                  className="ic-time-explore"
                  onClick={() => setTimelineExpanded(!timelineExpanded)}
                >
                  {timelineExpanded ? "Show less ↑" : "Explore this moment →"}
                </button>

                {timelineExpanded && (
                  <div className="ic-time-extra">
                    <span>{timelineYear === 1947 ? "🌟" : "📚"}</span>
                    <div>
                      <strong>
                        {timelineYear === 1947
                          ? "Why is this day important?"
                          : "Why is this day remembered?"}
                      </strong>
                      <p>
                        {timelineYear === 1947
                          ? "Many brave people struggled hard for India's freedom. We remember their contributions and celebrate Independence Day every year."
                          : "The Constitution provides a special set of rules for our country. We celebrate 26 January as Republic Day every year."}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="ic-time-challenge">
                <div className="ic-time-challenge-heading">
                  <span>🧠</span>
                  <div>
                    <strong>Time Traveller Challenge</strong>
                    <small>Test your understanding</small>
                  </div>
                </div>

                <p>Which event happened first?</p>

                <div className="ic-time-options">
                  {[
                    {
                      value: "1950",
                      label: "India decided to follow its Constitution",
                    },
                    { value: "1947", label: "India became independent" },
                  ].map((option) => (
                    <button
                      type="button"
                      key={option.value}
                      className={
                        timelineAnswer === option.value ? "chosen" : ""
                      }
                      onClick={() => {
                        setTimelineAnswer(option.value);
                        setShowTimelineAnswer(false);
                      }}
                    >
                      <span>{timelineAnswer === option.value ? "●" : "○"}</span>
                      {option.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="ic-time-check"
                  disabled={!timelineAnswer}
                  onClick={() => setShowTimelineAnswer(true)}
                >
                  Check my answer
                </button>

                {showTimelineAnswer && (
                  <div
                    className={`ic-time-result ${
                      timelineAnswer === "1947" ? "correct" : "incorrect"
                    }`}
                  >
                    <strong>
                      {timelineAnswer === "1947"
                        ? "Brilliant! You travelled through time correctly! 🎉"
                        : "Not quite! Let's try again. 💡"}
                    </strong>
                    <p>
                      India became independent in 1947. It decided to follow its
                      Constitution in 1950.
                    </p>
                    {timelineAnswer !== "1947" && (
                      <button
                        type="button"
                        onClick={() => {
                          setTimelineAnswer("");
                          setShowTimelineAnswer(false);
                        }}
                      >
                        Try again
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="ic-question-card">
              <span>THINK ABOUT IT</span>
              <p>
                Why do you think it is important to remember the people who
                struggled for India's freedom?
              </p>
              <small>
                Share your thoughts with your teacher or classmates.
              </small>
            </div>

            <button className="ic-primary" onClick={nextStage} type="button">
              Discover why rules matter <span>→</span>
            </button>
          </section>
        )}

        {stage === 1 && (
          <section className="ic-panel">
            <div className="ic-scene-label">
              SCENE 02 · A CLASSROOM QUESTION
            </div>
            <div className="ic-chip">IMAGINE THIS</div>
            <h3>What if there were no rules?</h3>
            <p>
              In the textbook, Priya asks: "Our country became free! Does this
              mean everyone could do whatever they want?"
            </p>
            <p>
              Her teacher asks the class to imagine what would happen if there
              were no rules.
            </p>

            <div className="ic-choice-scene">
              <div className="ic-choice-illustration">
                <span>🏫</span>
                <div className="ic-chaos-symbols">↗　↙　↘　↖</div>
                <small>A place where everyone acts differently</small>
              </div>
              <h4>Which situation would help everyone?</h4>
              <div className="ic-rule-choices">
                {ruleChoices.map((choice, index) => (
                  <button
                    type="button"
                    key={choice.title}
                    className={ruleChoice === index ? "selected" : ""}
                    onClick={() => {
                      setRuleChoice(index);
                      setShowRuleResult(false);
                    }}
                  >
                    <span>{choice.icon}</span>
                    <strong>{choice.title}</strong>
                    <small>{choice.description}</small>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="ic-primary"
                disabled={ruleChoice === null}
                onClick={() => setShowRuleResult(true)}
              >
                See what happens <span>→</span>
              </button>
              {showRuleResult && (
                <div
                  className={`ic-feedback ${ruleChoice === 1 ? "good" : "gentle"}`}
                >
                  <strong>
                    {ruleChoice === 1
                      ? "That's right! Rules help everyone. 🌟"
                      : "Think again! Let's consider everyone's safety and happiness."}
                  </strong>
                  <p>
                    A country needs rules to run smoothly and to keep everyone
                    safe and happy.
                  </p>
                </div>
              )}
            </div>

            <div className="ic-rule-idea">
              <span>📘</span>
              <div>
                <strong>Remember</strong>
                <p>
                  Freedom does not mean that we can do anything without thinking
                  about others. Rules help people live together.
                </p>
              </div>
            </div>

            <button className="ic-primary" onClick={nextStage} type="button">
              Meet the Constitution <span>→</span>
            </button>
          </section>
        )}

        {stage === 2 && (
          <section className="ic-panel">
            <div className="ic-scene-label">
              SCENE 03 · THE SPECIAL BOOK OF RULES
            </div>
            <div className="ic-constitution-scene">
              <div className="ic-book">
                <div className="ic-book-cover">
                  <span>THE</span>
                  <strong>CONSTITUTION</strong>
                  <i>OF INDIA</i>
                  <b>✦</b>
                </div>
                <div className="ic-book-pages" />
              </div>
              <div className="ic-book-rays">✦　✧　✦</div>
            </div>

            <div className="ic-chip">A VERY IMPORTANT BOOK</div>
            <h3>What is the Constitution?</h3>
            <p>
              The teacher explains that a country needs rules to run smoothly
              and keep everyone safe and happy. So, a plan and a set of rules
              were made for our country.
            </p>
            <div className="ic-date-highlight">
              <span>26</span>
              <div>
                <strong>January 1950</strong>
                <p>
                  India decided to follow this special book of rules called the
                  Constitution.
                </p>
              </div>
            </div>

            <div className="ic-connection">
              <div className="ic-connection-step">
                <span>15 AUG 1947</span>
                <strong>Independence Day</strong>
                <p>India became free.</p>
              </div>
              <div className="ic-connection-arrow">→</div>
              <div className="ic-connection-step">
                <span>26 JAN 1950</span>
                <strong>Republic Day</strong>
                <p>India decided to follow its Constitution.</p>
              </div>
            </div>

            <div className="ic-remember-card">
              <span>💡</span>
              <div>
                <strong>Why do we celebrate Republic Day?</strong>
                <p>
                  We celebrate 26 January every year because on this day in
                  1950, India decided to follow its Constitution.
                </p>
              </div>
            </div>

            <button className="ic-primary" onClick={nextStage} type="button">
              Connect it to your school <span>→</span>
            </button>
          </section>
        )}

        {stage === 3 && (
          <section className="ic-panel">
            <div className="ic-scene-label">
              SCENE 04 · CONNECT WITH YOUR SCHOOL
            </div>
            <div className="ic-chip">YOUR TURN TO REFLECT</div>
            <h3>How does your school celebrate freedom?</h3>
            <p>
              The textbook asks you to think about the events that take place at
              your school on Independence Day.
            </p>

            <div className="ic-school-celebration">
              <div className="ic-school-card">
                <span>🎤</span>
                <strong>Speeches and songs</strong>
              </div>
              <div className="ic-school-card">
                <span>🇮🇳</span>
                <strong>Flag ceremony</strong>
              </div>
              <div className="ic-school-card">
                <span>💃</span>
                <strong>Cultural programmes</strong>
              </div>
              <div className="ic-school-card">
                <span>🎨</span>
                <strong>Posters and decorations</strong>
              </div>
            </div>

            <div className="ic-reflection-box">
              <label htmlFor="ic-school-events">
                What events take place at your school on Independence Day?
              </label>
              <textarea
                id="ic-school-events"
                rows={5}
                value={schoolEvents}
                onChange={(event) => setSchoolEvents(event.target.value)}
                placeholder="At my school, we celebrate Independence Day by..."
              />
              <small>
                This is a personal reflection. Your answer may be different from
                your classmates' answers.
              </small>
            </div>

            <div className="ic-discuss">
              <span>🗣️</span>
              <div>
                <strong>Discuss with your class</strong>
                <p>
                  What is your favourite part of the Independence Day
                  celebration at school? Why?
                </p>
              </div>
            </div>

            <button className="ic-primary" onClick={nextStage} type="button">
              Create your school rulebook <span>→</span>
            </button>
          </section>
        )}

        {stage === 4 && (
          <section className="ic-panel">
            <div className="ic-scene-label">SCENE 05 · TEXTBOOK ACTIVITY 2</div>
            <div className="ic-chip">ACTIVITY WORKSHOP</div>
            <h3>Let's create our school rulebook!</h3>
            <p>
              Every school follows rules to help everyone learn and stay safe.
              The textbook asks you to write down five rules followed at your
              school.
            </p>

            <div className="ic-rulebook">
              <div className="ic-rulebook-header">
                <span>📖</span>
                <div>
                  <strong>MY SCHOOL RULEBOOK</strong>
                  <small>Five rules we follow</small>
                </div>
              </div>

              {rules.map((rule, index) => (
                <div className="ic-rule-line" key={index}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <input
                    value={rule}
                    onChange={(event) => updateRule(index, event.target.value)}
                    placeholder={`Write school rule ${index + 1}...`}
                    aria-label={`School rule ${index + 1}`}
                  />
                </div>
              ))}

              <div className="ic-new-rule">
                <span>✦</span>
                <div>
                  <strong>My new rule idea</strong>
                  <p>
                    If you could make one new rule for your school, what would
                    it be?
                  </p>
                  <textarea
                    rows={3}
                    value={newRule}
                    onChange={(event) => {
                      setNewRule(event.target.value);
                      setShowRuleSummary(false);
                    }}
                    placeholder="I would make a new rule that..."
                  />
                </div>
              </div>
            </div>

            <button
              className="ic-primary"
              type="button"
              disabled={!filledRules.length || !newRule.trim()}
              onClick={() => setShowRuleSummary(true)}
            >
              Finish my rulebook <span>✓</span>
            </button>

            {showRuleSummary && (
              <div className="ic-feedback good">
                <strong>Your school rulebook is ready! 🎉</strong>
                <p>
                  You wrote {filledRules.length} school rule
                  {filledRules.length === 1 ? "" : "s"} and suggested a new one.
                  Share your ideas with your classmates.
                </p>
                <div className="ic-rule-summary">
                  {filledRules.map((rule, index) => (
                    <div key={index}>
                      <span>{index + 1}.</span> {rule}
                    </div>
                  ))}
                  <div>
                    <span>✦</span> {newRule}
                  </div>
                </div>
              </div>
            )}

            <div className="ic-teacher-note">
              <span>👩‍🏫</span>
              <p>
                Discuss your rules together. Are they fair, helpful and safe for
                everyone?
              </p>
            </div>

            <button className="ic-primary" onClick={nextStage} type="button">
              Finish this topic <span>→</span>
            </button>
          </section>
        )}

        {stage === 5 && (
          <section className="ic-panel ic-finish">
            <div className="ic-finish-art">
              <div className="ic-finish-book">
                <span>📘</span>
                <strong>OUR RULES</strong>
              </div>
              <i>✦</i>
              <b>✧</b>
              <em>✦</em>
            </div>
            <div className="ic-chip">JOURNEY COMPLETE</div>
            <h3>Freedom, responsibility and rules!</h3>
            <p>
              You discovered why India celebrates Independence Day and Republic
              Day, why a country needs rules and what the Constitution means.
            </p>

            <div className="ic-recap">
              <div>
                <span>01</span> India became independent on 15 August 1947.
              </div>
              <div>
                <span>02</span> Many brave people struggled for India's freedom.
              </div>
              <div>
                <span>03</span> A country needs rules to run smoothly and keep
                people safe and happy.
              </div>
              <div>
                <span>04</span> India decided to follow its Constitution on 26
                January 1950.
              </div>
              <div>
                <span>05</span> Schools also have rules, and students can
                suggest new ones.
              </div>
            </div>

            <div className="ic-finish-actions">
              <button className="ic-primary" onClick={restart} type="button">
                ↻ Explore again
              </button>
              <button
                className="ic-secondary"
                onClick={() => setStage(0)}
                type="button"
              >
                Back to beginning
              </button>
            </div>
          </section>
        )}
      </div>

      <div className="ic-footer">
        <button type="button" disabled={stage === 0} onClick={previousStage}>
          ← Previous
        </button>
        <span>
          {stage + 1} / {stages.length}
        </span>
        <button
          type="button"
          disabled={stage === stages.length - 1}
          onClick={nextStage}
        >
          Next →
        </button>
      </div>

      {popup && (
        <div
          className="ic-popup-backdrop"
          role="presentation"
          onClick={() => {
            setPopup("");
            setPopupFactOpen(false);
          }}
        >
          <div
            className="ic-popup ic-popup-animated"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ic-popup-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="ic-popup-close"
              onClick={() => {
                setPopup("");
                setPopupFactOpen(false);
              }}
              aria-label="Close popup"
            >
              ×
            </button>

            <div className="ic-popup-decor">
              <span>✦</span>
              <span>✧</span>
              <span>✦</span>
              <span>✧</span>
              <span>✦</span>
            </div>

            {popup === "independence" ? (
              <div className="ic-popup-flag-scene">
                <div className="ic-popup-pole">
                  <div className="ic-popup-flag">
                    <div className="ic-flag-saffron" />
                    <div className="ic-flag-white">
                      <span>☸</span>
                    </div>
                    <div className="ic-flag-green" />
                  </div>
                </div>
                <div className="ic-popup-cloud">☁</div>
              </div>
            ) : (
              <div className="ic-popup-postal-art">
                <span className="ic-postal-sun">✦</span>
                <span className="ic-postal-mail">✉</span>
                <span className="ic-postal-spark">✧</span>
              </div>
            )}

            <span className="ic-popup-label">
              {popup === "independence"
                ? "A MOMENT IN HISTORY"
                : "A LITTLE INDIA DISCOVERY"}
            </span>

            <h3 id="ic-popup-title">
              {popup === "independence"
                ? "India's Independence"
                : "A country connected!"}
            </h3>

            <p className="ic-popup-description">
              {popup === "independence"
                ? "India became independent on 15 August 1947. Before that, we were not free to take decisions ourselves. Many brave people struggled hard to make India free."
                : "The textbook shares an interesting fact: India runs the world's largest postal network!"}
            </p>

            <button
              type="button"
              className="ic-popup-discover"
              onClick={() => setPopupFactOpen(!popupFactOpen)}
            >
              {popupFactOpen ? "Hide the discovery ↑" : "✨ Discover a fact"}
            </button>

            {popupFactOpen && (
              <div className="ic-popup-reveal">
                <span className="ic-reveal-star">✦</span>
                <strong>
                  {popup === "independence"
                    ? "Freedom comes with responsibility!"
                    : "Connecting people across India!"}
                </strong>
                <p>
                  {popup === "independence"
                    ? "After becoming free, our country needed rules to help everyone live together safely and peacefully. This is why the Constitution is so important."
                    : "Postal services help people send letters and parcels to different places. They help connect people who live far apart."}
                </p>
              </div>
            )}

            <button
              type="button"
              className="ic-popup-done"
              onClick={() => {
                setPopup("");
                setPopupFactOpen(false);
              }}
            >
              Got it! <span>✦</span>
            </button>

            <div className="ic-popup-bottom-text">
              KEEP EXPLORING · KEEP DISCOVERING
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default IndependenceConstitution;
