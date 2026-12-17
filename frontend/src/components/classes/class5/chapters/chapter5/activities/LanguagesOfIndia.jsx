
import React, { useState } from "react";

import "./LanguagesOfIndia.css";

const stages = [
  "Welcome",
  "Language wall",
  "Mango word lab",
  "Culture connections",
  "Translation discovery",
  "Complete",
];

const textbookLanguages = [
  { name: "Tamil", word: "Māmpalam", note: "Given in the textbook" },
  { name: "Telugu", word: "", note: "Discover with your classmates" },
  { name: "Marathi", word: "", note: "Discover with your classmates" },
  { name: "Bengali", word: "", note: "Discover with your classmates" },
];

const cultureCards = [
  {
    id: "history",
    title: "History",
    icon: "📜",
    colour: "history",
    description:
      "Every language carries its own history. It connects people with stories from the past.",
    question: "What stories have you heard in a language spoken at home?",
  },
  {
    id: "songs",
    title: "Songs",
    icon: "🎵",
    colour: "songs",
    description:
      "Languages have their own songs. Songs help people share feelings, memories and traditions.",
    question: "Which song do you enjoy hearing in a language you know?",
  },
  {
    id: "stories",
    title: "Stories",
    icon: "📖",
    colour: "stories",
    description:
      "Stories are told in different languages and passed from one person to another.",
    question: "Can you remember a story someone has told you?",
  },
  {
    id: "food",
    title: "Food",
    icon: "🍲",
    colour: "food",
    description:
      "People across India enjoy different foods that are special to their areas.",
    question: "What food is special in your family or area?",
  },
  {
    id: "clothes",
    title: "Clothing",
    icon: "👘",
    colour: "clothes",
    description:
      "Different areas have clothing styles that are special to their culture.",
    question: "What traditional clothes have you seen?",
  },
  {
    id: "dance",
    title: "Songs and dances",
    icon: "💃",
    colour: "dance",
    description:
      "People enjoy songs and dances that are unique or special to their area.",
    question: "Which dance or music have you seen or enjoyed?",
  },
];

function LanguagesOfIndia() {
  const [stage, setStage] = useState(0);

  // Classroom language wall
  const [studentName, setStudentName] = useState("");
  const [studentLanguage, setStudentLanguage] = useState("");
  const [classLanguages, setClassLanguages] = useState([]);
  const [languageError, setLanguageError] = useState("");

  // Mango word lab
  const [mangoWords, setMangoWords] = useState(
    Object.fromEntries(textbookLanguages.map((item) => [item.name, item.word]))
  );
  const [mangoSaved, setMangoSaved] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("Tamil");

  // Culture connections
  const [activeCulture, setActiveCulture] = useState("history");
  const [cultureThoughts, setCultureThoughts] = useState({});
  const [cultureRevealed, setCultureRevealed] = useState(false);

  // Translation discovery
  const [translationWord, setTranslationWord] = useState("mango");
  const [translationLanguage, setTranslationLanguage] = useState("Marathi");
  const [translationResult, setTranslationResult] = useState("");
  const [translationHistory, setTranslationHistory] = useState([]);

  const [showDidYouKnow, setShowDidYouKnow] = useState(false);

  const goTo = (next) => {
    setStage(Math.max(0, Math.min(5, next)));
  };

  const addClassLanguage = () => {
    if (!studentName.trim() || !studentLanguage.trim()) {
      setLanguageError("Enter both the student's name and a language.");
      return;
    }

    setClassLanguages((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${previous.length}`,
        name: studentName.trim(),
        language: studentLanguage.trim(),
      },
    ]);

    setStudentName("");
    setStudentLanguage("");
    setLanguageError("");
  };

  const removeClassLanguage = (id) => {
    setClassLanguages((previous) => previous.filter((item) => item.id !== id));
  };

  const updateMangoWord = (language, value) => {
    setMangoWords((previous) => ({ ...previous, [language]: value }));
    setMangoSaved(false);
  };

  const saveMangoWords = () => {
    setMangoSaved(true);
  };

  const submitTranslation = () => {
    if (!translationWord.trim() || !translationResult.trim()) return;

    setTranslationHistory((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${previous.length}`,
        word: translationWord.trim(),
        language: translationLanguage,
        result: translationResult.trim(),
      },
    ]);

    setTranslationResult("");
  };

  const currentCulture = cultureCards.find((item) => item.id === activeCulture);

  const languageCounts = classLanguages.reduce((counts, item) => {
    const key = item.language.trim();
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});

  const uniqueLanguageCount = Object.keys(languageCounts).length;

  const restart = () => {
    setStage(0);
    setStudentName("");
    setStudentLanguage("");
    setClassLanguages([]);
    setLanguageError("");
    setMangoWords(
      Object.fromEntries(textbookLanguages.map((item) => [item.name, item.word]))
    );
    setMangoSaved(false);
    setSelectedLanguage("Tamil");
    setActiveCulture("history");
    setCultureThoughts({});
    setCultureRevealed(false);
    setTranslationWord("mango");
    setTranslationLanguage("Marathi");
    setTranslationResult("");
    setTranslationHistory([]);
    setShowDidYouKnow(false);
  };

  return (
    <div className="lia">
      {/* HEADER */}
      <header className="lia-header">
        <div>
          <span className="lia-eyebrow">CHAPTER 5 · DISCOVERY QUEST 05</span>
          <h2>Languages of India</h2>
          <p>Many voices, many stories, one beautiful country!</p>
        </div>

        <div className="lia-header-art" aria-hidden="true">
          <span className="lia-letter lia-letter-one">अ</span>
          <span className="lia-letter lia-letter-two">அ</span>
          <span className="lia-letter lia-letter-three">অ</span>
          <span className="lia-letter lia-letter-four">అ</span>
          <span className="lia-header-star">✦</span>
        </div>
      </header>

      <div className="lia-shortcuts">
        <button type="button" onClick={() => setShowDidYouKnow(true)}>
          💡 Did you know?
        </button>
        <span>🌈 Explore India's language mosaic</span>
      </div>

      {/* PROGRESS */}
      <nav className="lia-progress" aria-label="Learning stages">
        {stages.map((label, index) => (
          <button
            type="button"
            key={label}
            className={`${stage === index ? "active" : ""} ${stage > index ? "done" : ""}`}
            onClick={() => goTo(index)}
          >
            <span>{stage > index ? "✓" : `0${index + 1}`}</span>
            <small>{label}</small>
          </button>
        ))}
      </nav>

      <main className="lia-main" key={stage}>
        {/* STAGE 1 — WELCOME */}
        {stage === 0 && (
          <section className="lia-panel">
            <div className="lia-scene-label">WELCOME TO THE LANGUAGE GARDEN</div>

            <div className="lia-garden-scene">
              <div className="lia-garden-sun" />
              <div className="lia-garden-cloud lia-cloud-one" />
              <div className="lia-garden-cloud lia-cloud-two" />

              <div className="lia-speech lia-speech-one">Hello!</div>
              <div className="lia-speech lia-speech-two">வணக்கம்!</div>
              <div className="lia-speech lia-speech-three">नमस्कार!</div>

              <div className="lia-garden-characters">
                <div className="lia-character character-one">
                  <span className="lia-character-head">😊</span>
                  <span className="lia-character-body" />
                </div>
                <div className="lia-character character-two">
                  <span className="lia-character-head">😊</span>
                  <span className="lia-character-body" />
                </div>
                <div className="lia-character character-three">
                  <span className="lia-character-head">😊</span>
                  <span className="lia-character-body" />
                </div>
              </div>

              <div className="lia-garden-ground" />
              <div className="lia-garden-caption">A GARDEN OF MANY LANGUAGES</div>
            </div>

            <span className="lia-chip">LET'S DISCOVER</span>
            <h3>Did you know that India speaks in thousands of voices?</h3>
            <p>
              People in India speak many languages. Each language is rich
              with its own history, songs and stories. More than a thousand
              languages are spoken across our country!
            </p>

            <div className="lia-language-ribbon">
              <span>नमस्ते</span>
              <span>வணக்கம்</span>
              <span>నమస్కారం</span>
              <span>নমস্কার</span>
              <span>ನಮಸ್ಕಾರ</span>
            </div>

            <div className="lia-learning-cards">
              <div><span>🗣️</span><strong>Listen</strong><small>Discover languages in your class.</small></div>
              <div><span>🥭</span><strong>Explore</strong><small>Learn one word in many languages.</small></div>
              <div><span>🎶</span><strong>Celebrate</strong><small>Connect languages with culture.</small></div>
            </div>

            <div className="lia-note">
              <span>🌟</span>
              <div>
                <strong>One country, many languages</strong>
                <p>
                  Every language is valuable. We can learn from one another
                  and respect the languages people speak.
                </p>
              </div>
            </div>

            <button className="lia-primary" type="button" onClick={() => goTo(1)}>
              Enter the language garden <span>→</span>
            </button>
          </section>
        )}

        {/* STAGE 2 — CLASSROOM LANGUAGE WALL */}
        {stage === 1 && (
          <section className="lia-panel">
            <div className="lia-scene-label">ACTIVITY 5 · PART 1</div>
            <span className="lia-chip">CLASSROOM LANGUAGE WALL</span>
            <h3>Which languages do your classmates speak?</h3>
            <p>
              Find out about the languages spoken by students in your class
              and name them. Ask your classmates and add their answers here.
            </p>

            <div className="lia-classroom-scene">
              <div className="lia-classroom-board">
                <span>OUR CLASS</span>
                <strong>Many languages!</strong>
                <div className="lia-board-letters">
                  <i>अ</i><i>அ</i><i>অ</i><i>అ</i>
                </div>
              </div>
              <div className="lia-classroom-desk">
                <span>👧🏻</span><span>👦🏽</span><span>👧🏾</span><span>👦🏻</span>
              </div>
              <div className="lia-classroom-floor" />
            </div>

            <div className="lia-form-card">
              <div className="lia-form-heading">
                <span>✍️</span>
                <div>
                  <strong>Add a classmate</strong>
                  <small>Record the languages students speak.</small>
                </div>
              </div>

              <label className="lia-field">
                Student's name
                <input
                  value={studentName}
                  onChange={(event) => setStudentName(event.target.value)}
                  placeholder="Enter name"
                />
              </label>

              <label className="lia-field">
                Language spoken
                <input
                  value={studentLanguage}
                  onChange={(event) => setStudentLanguage(event.target.value)}
                  placeholder="e.g. Marathi, Hindi, Tamil..."
                  onKeyDown={(event) => {
                    if (event.key === "Enter") addClassLanguage();
                  }}
                />
              </label>

              {languageError && <p className="lia-error">{languageError}</p>}

              <button className="lia-add-button" type="button" onClick={addClassLanguage}>
                + Add to language wall
              </button>
            </div>

            <div className="lia-wall">
              <div className="lia-wall-heading">
                <div>
                  <span>OUR DISCOVERY WALL</span>
                  <h4>Languages in our classroom</h4>
                </div>
                <div className="lia-wall-count">{classLanguages.length}</div>
              </div>

              {classLanguages.length === 0 ? (
                <div className="lia-empty-wall">
                  <span>🗣️</span>
                  <strong>Your language wall is waiting!</strong>
                  <p>Add the first classmate's language to begin.</p>
                </div>
              ) : (
                <>
                  <div className="lia-language-tags">
                    {Object.entries(languageCounts).map(([language, count], index) => (
                      <div
                        className={`lia-language-tag tag-${index % 6}`}
                        key={language}
                      >
                        <span>{["💬", "🌸", "🎵", "📚", "🌈", "✨"][index % 6]}</span>
                        <strong>{language}</strong>
                        <small>{count}</small>
                      </div>
                    ))}
                  </div>

                  <div className="lia-classmate-list">
                    {classLanguages.map((item) => (
                      <div key={item.id}>
                        <span className="lia-person-dot">👤</span>
                        <strong>{item.name}</strong>
                        <span className="lia-person-language">{item.language}</span>
                        <button
                          type="button"
                          onClick={() => removeClassLanguage(item.id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="lia-wall-summary">
                    <span>🌟</span>
                    Our class has discovered <strong>{uniqueLanguageCount}</strong>{" "}
                    {uniqueLanguageCount === 1 ? "language" : "different languages"}!
                  </div>
                </>
              )}
            </div>

            <div className="lia-note">
              <span>🤝</span>
              <div>
                <strong>Ask and listen</strong>
                <p>
                  A classmate may speak more than one language. Add another
                  entry for that student if needed.
                </p>
              </div>
            </div>

            <button className="lia-primary" type="button" onClick={() => goTo(2)}>
              Continue to the word lab <span>→</span>
            </button>
          </section>
        )}

        {/* STAGE 3 — MANGO WORD LAB */}
        {stage === 2 && (
          <section className="lia-panel">
            <div className="lia-scene-label">ACTIVITY 5 · PART 2</div>
            <span className="lia-chip">THE MANGO WORD LAB</span>
            <h3>One fruit, many names!</h3>
            <p>
              Pick a specific word and learn what it is called in different
              languages. The textbook uses the word <strong>mango</strong>.
            </p>

            <div className="lia-mango-scene">
              <div className="lia-mango-sun" />
              <div className="lia-mango-leaf leaf-one" />
              <div className="lia-mango-leaf leaf-two" />
              <div className="lia-mango-fruit">🥭</div>
              <div className="lia-mango-spark spark-one">✦</div>
              <div className="lia-mango-spark spark-two">✧</div>
              <div className="lia-mango-caption">MANGO · A WORD TO EXPLORE</div>
            </div>

            <div className="lia-word-instruction">
              <span>🔍</span>
              <div>
                <strong>Be a word explorer!</strong>
                <p>
                  Choose a language, ask someone who speaks it, and discover
                  how they say the word mango.
                </p>
              </div>
            </div>

            <div className="lia-language-tabs">
              {textbookLanguages.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  className={selectedLanguage === item.name ? "selected" : ""}
                  onClick={() => setSelectedLanguage(item.name)}
                >
                  {item.name}
                </button>
              ))}
            </div>

            {textbookLanguages
              .filter((item) => item.name === selectedLanguage)
              .map((item) => (
                <div className="lia-word-focus" key={item.name}>
                  <div className="lia-word-focus-top">
                    <span>{item.name}</span>
                    {item.word ? (
                      <span className="lia-given-label">TEXTBOOK EXAMPLE</span>
                    ) : (
                      <span className="lia-discover-label">YOUR DISCOVERY</span>
                    )}
                  </div>

                  {item.word ? (
                    <>
                      <div className="lia-word-large">{item.word}</div>
                      <p>This is the word given in the textbook for mango in {item.name}.</p>
                    </>
                  ) : (
                    <>
                      <input
                        className="lia-word-input"
                        value={mangoWords[item.name]}
                        onChange={(event) => updateMangoWord(item.name, event.target.value)}
                        placeholder={`How do you say mango in ${item.name}?`}
                      />
                      <p>Ask a classmate, family member or teacher who knows this language.</p>
                    </>
                  )}
                </div>
              ))}

            <div className="lia-mango-table-wrap">
              <div className="lia-table-heading">
                <span>🥭</span>
                <div>
                  <strong>Our mango word collection</strong>
                  <small>Fill in the words you discover.</small>
                </div>
              </div>

              <div className="lia-mango-table">
                <div className="lia-mango-table-row table-head">
                  <strong>Language</strong>
                  <strong>How is it said?</strong>
                </div>

                {textbookLanguages.map((item) => (
                  <div className="lia-mango-table-row" key={item.name}>
                    <strong>{item.name}</strong>
                    {item.word ? (
                      <span className="lia-known-word">{item.word}</span>
                    ) : (
                      <input
                        value={mangoWords[item.name]}
                        onChange={(event) => updateMangoWord(item.name, event.target.value)}
                        placeholder="Discover and enter"
                        aria-label={`Mango in ${item.name}`}
                      />
                    )}
                  </div>
                ))}
              </div>

              <button
                className="lia-add-button"
                type="button"
                onClick={saveMangoWords}
              >
                Save my mango discoveries
              </button>

              {mangoSaved && (
                <div className="lia-saved-message">
                  <span>🎉</span>
                  Your mango word collection has been saved for this lesson!
                </div>
              )}
            </div>

            <div className="lia-note">
              <span>📖</span>
              <div>
                <strong>Remember</strong>
                <p>
                  The textbook gives Māmpalam for Tamil. Find the other
                  words by asking people who speak those languages.
                </p>
              </div>
            </div>

            <button className="lia-primary" type="button" onClick={() => goTo(3)}>
              Explore culture connections <span>→</span>
            </button>
          </section>
        )}

        {/* STAGE 4 — CULTURE CONNECTIONS */}
        {stage === 3 && (
          <section className="lia-panel">
            <div className="lia-scene-label">EXPLORE · CULTURE CONNECTIONS</div>
            <span className="lia-chip">LANGUAGE AND CULTURE</span>
            <h3>Every language has a world of its own!</h3>
            <p>
              Each language is rich with its own history, songs and stories.
              People across India also enjoy food, clothing, songs and dances
              that are unique or special to their area.
            </p>

            <div className="lia-culture-scene">
              <div className="lia-culture-sun" />
              <div className="lia-culture-ribbon ribbon-one" />
              <div className="lia-culture-ribbon ribbon-two" />
              <div className="lia-culture-orbit">
                <span className="orbit-item orbit-history">📜</span>
                <span className="orbit-item orbit-song">🎵</span>
                <span className="orbit-item orbit-story">📖</span>
                <span className="orbit-item orbit-food">🍲</span>
                <span className="orbit-item orbit-clothes">👘</span>
                <span className="orbit-item orbit-dance">💃</span>
                <div className="lia-culture-centre">🌈</div>
              </div>
              <span className="lia-culture-caption">MANY WAYS TO SHARE OUR CULTURE</span>
            </div>

            <div className="lia-culture-instruction">
              <strong>Tap each tile to explore!</strong>
              <span>↓</span>
            </div>

            <div className="lia-culture-grid">
              {cultureCards.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`lia-culture-card ${item.colour} ${activeCulture === item.id ? "active" : ""}`}
                  onClick={() => {
                    setActiveCulture(item.id);
                    setCultureRevealed(false);
                  }}
                >
                  <span>{item.icon}</span>
                  <strong>{item.title}</strong>
                  <small>{activeCulture === item.id ? "Selected" : "Explore"}</small>
                </button>
              ))}
            </div>

            {currentCulture && (
              <div className="lia-culture-detail">
                <div className="lia-culture-detail-heading">
                  <span>{currentCulture.icon}</span>
                  <div>
                    <small>DISCOVER</small>
                    <h4>{currentCulture.title}</h4>
                  </div>
                </div>

                <p>{currentCulture.description}</p>

                <div className="lia-culture-question">
                  <strong>Think and share</strong>
                  <p>{currentCulture.question}</p>
                  <textarea
                    rows={2}
                    value={cultureThoughts[activeCulture] || ""}
                    onChange={(event) =>
                      setCultureThoughts((previous) => ({
                        ...previous,
                        [activeCulture]: event.target.value,
                      }))
                    }
                    placeholder="Write or discuss your idea..."
                  />
                </div>

                <button
                  type="button"
                  className="lia-reveal-button"
                  onClick={() => setCultureRevealed((previous) => !previous)}
                >
                  {cultureRevealed ? "Hide reflection" : "Show my reflection"}
                </button>

                {cultureRevealed && (
                  <div className="lia-reflection">
                    <span>💬</span>
                    {cultureThoughts[activeCulture]?.trim()
                      ? cultureThoughts[activeCulture]
                      : "Discuss your idea with your classmates. There can be many different answers!"}
                  </div>
                )}
              </div>
            )}

            <div className="lia-note">
              <span>🌏</span>
              <div>
                <strong>Many cultures, many stories</strong>
                <p>
                  Languages, food, clothes, songs and dances make different
                  areas of India special.
                </p>
              </div>
            </div>

            <button className="lia-primary" type="button" onClick={() => goTo(4)}>
              Discover translation tools <span>→</span>
            </button>
          </section>
        )}

        {/* STAGE 5 — TRANSLATION DISCOVERY */}
        {stage === 4 && (
          <section className="lia-panel">
            <div className="lia-scene-label">DID YOU KNOW? · LANGUAGE TOOLS</div>
            <span className="lia-chip">THE TRANSLATION DISCOVERY DESK</span>
            <h3>Can a mobile app help us understand another language?</h3>
            <p>
              Yes! The textbook tells us that mobile applications can
              translate one language to another. We can use them to learn
              and understand many languages.
            </p>

            <div className="lia-phone-scene">
              <div className="lia-phone-spark spark-left">✦</div>
              <div className="lia-phone">
                <div className="lia-phone-speaker" />
                <div className="lia-phone-screen">
                  <span className="lia-phone-app-icon">🌐</span>
                  <strong>Language helper</strong>
                  <div className="lia-phone-language-row">
                    <span>English</span><b>→</b><span>Another language</span>
                  </div>
                  <div className="lia-phone-word">Hello!</div>
                  <div className="lia-phone-result">Translation</div>
                  <div className="lia-phone-dots"><i /><i /><i /></div>
                </div>
              </div>
              <div className="lia-phone-spark spark-right">✧</div>
              <span className="lia-phone-caption">A TOOL FOR LEARNING LANGUAGES</span>
            </div>

            <div className="lia-translation-info">
              <span>💡</span>
              <div>
                <strong>How can it help?</strong>
                <p>
                  A translation app can show how a word or sentence is
                  expressed in another language. It can help us learn
                  and understand languages we do not know.
                </p>
              </div>
            </div>

            <div className="lia-translation-practice">
              <div className="lia-practice-heading">
                <span>🧪</span>
                <div>
                  <strong>Try a translation record</strong>
                  <small>Use a translation app with your teacher or family.</small>
                </div>
              </div>

              <label className="lia-field">
                Word you want to translate
                <input
                  value={translationWord}
                  onChange={(event) => setTranslationWord(event.target.value)}
                  placeholder="Enter a word"
                />
              </label>

              <label className="lia-field">
                Language you want to explore
                <select
                  value={translationLanguage}
                  onChange={(event) => setTranslationLanguage(event.target.value)}
                >
                  <option>Marathi</option>
                  <option>Hindi</option>
                  <option>Tamil</option>
                  <option>Telugu</option>
                  <option>Bengali</option>
                  <option>Kannada</option>
                  <option>Malayalam</option>
                  <option>Gujarati</option>
                  <option>Punjabi</option>
                  <option>Other</option>
                </select>
              </label>

              <label className="lia-field">
                Translation you discovered
                <input
                  value={translationResult}
                  onChange={(event) => setTranslationResult(event.target.value)}
                  placeholder="Enter the translated word"
                />
              </label>

              <button
                type="button"
                className="lia-add-button"
                disabled={!translationWord.trim() || !translationResult.trim()}
                onClick={submitTranslation}
              >
                Save translation
              </button>

              {translationHistory.length > 0 && (
                <div className="lia-translation-history">
                  <strong>My translation notebook</strong>
                  {translationHistory.map((item) => (
                    <div key={item.id}>
                      <span>{item.word}</span>
                      <b>→</b>
                      <strong>{item.result}</strong>
                      <small>{item.language}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lia-note">
              <span>👩‍🏫</span>
              <div>
                <strong>Learn with care</strong>
                <p>
                  Ask a teacher or someone who knows the language to help
                  check a translation. Apps are learning tools.
                </p>
              </div>
            </div>

            <button className="lia-primary" type="button" onClick={() => goTo(5)}>
              Complete my language journey <span>✦</span>
            </button>
          </section>
        )}

        {/* STAGE 6 — COMPLETE */}
        {stage === 5 && (
          <section className="lia-panel lia-finish">
            <div className="lia-finish-scene">
              <span>अ</span>
              <span>அ</span>
              <span>অ</span>
              <span>అ</span>
              <span>ಕ</span>
              <div>✦</div>
            </div>

            <span className="lia-chip">LANGUAGE EXPLORER COMPLETE</span>
            <h3>Every language adds a new colour to India!</h3>
            <p>
              You explored the languages spoken in your classroom,
              discovered the word for mango, and learnt how languages
              connect with culture.
            </p>

            <div className="lia-completion-summary">
              <h4>YOUR DISCOVERY RECORD</h4>
              <div><span>🗣️</span><p>Classmates recorded: <strong>{classLanguages.length}</strong></p></div>
              <div><span>🌈</span><p>Different classroom languages recorded: <strong>{uniqueLanguageCount}</strong></p></div>
              <div><span>🥭</span><p>Mango words discovered: <strong>{textbookLanguages.filter((item) => mangoWords[item.name]?.trim()).length} / 4</strong></p></div>
              <div><span>🎶</span><p>Culture connections explored: <strong>{cultureCards.length}</strong></p></div>
              <div><span>🌐</span><p>Translations recorded: <strong>{translationHistory.length}</strong></p></div>
            </div>

            <div className="lia-finish-message">
              <span>💛</span>
              <div>
                <strong>Our languages make us richer!</strong>
                <p>
                  Every language has its own value. Listening, learning
                  and respecting one another helps us celebrate India's
                  many voices.
                </p>
              </div>
            </div>

            <button className="lia-primary" type="button" onClick={restart}>
              ↻ Explore again
            </button>
          </section>
        )}
      </main>

      <footer className="lia-footer">
        <button type="button" disabled={stage === 0} onClick={() => goTo(stage - 1)}>
          ← Previous
        </button>
        <span>STAGE {stage + 1} / 6</span>
        <button type="button" disabled={stage === 5} onClick={() => goTo(stage + 1)}>
          Next →
        </button>
      </footer>

      {/* DID YOU KNOW POPUP */}
      {showDidYouKnow && (
        <div
          className="lia-popup-backdrop"
          onClick={() => setShowDidYouKnow(false)}
        >
          <div
            className="lia-popup"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="lia-popup-close"
              onClick={() => setShowDidYouKnow(false)}
              aria-label="Close"
            >
              ×
            </button>

            <span className="lia-popup-art">🌐</span>
            <span className="lia-popup-label">DID YOU KNOW?</span>
            <h3>Technology can help us learn languages!</h3>
            <p>
              There are mobile applications that can translate one language
              to another. We can use them to learn and understand many
              languages.
            </p>
            <div className="lia-popup-extra">
              Try using a translation app with your teacher or family.
              Check the result with someone who knows the language.
            </div>
            <button
              className="lia-primary"
              type="button"
              onClick={() => setShowDidYouKnow(false)}
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LanguagesOfIndia;
