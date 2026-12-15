import React, { useEffect, useState } from "react";
import "./WhatWeDoMatters.css";

const situations = [
  {
    scene: "water",
    title: "The water-tap queue",
    story:
      "Two students are pushing and skipping the line at the water tap while others are waiting.",
    question: "What would make this situation better?",
    choices: [
      "Push ahead so you get water first",
      "Wait for your turn and remind others politely",
      "Leave the tap running",
    ],
    answer: 1,
    lesson:
      "Waiting for our turn is a simple way to show respect. Everyone deserves a fair chance.",
    prevention: "Make an orderly queue and take turns.",
  },
  {
    scene: "bench",
    title: "The scribbled bench",
    story:
      "A student is scribbling on a classroom bench with a marker. Another child watches but says nothing.",
    question: "What is a helpful response?",
    choices: [
      "Encourage the student to stop and keep the bench clean",
      "Start scribbling too",
      "Ignore it and laugh",
    ],
    answer: 0,
    lesson:
      "School furniture belongs to everyone. We should care for shared spaces.",
    prevention:
      "Use classroom materials properly and remind friends respectfully.",
  },
  {
    scene: "wrapper",
    title: "The playground wrapper",
    story:
      "Someone throws a wrapper in the playground. A younger student copies the same act.",
    question: "What should you do?",
    choices: [
      "Throw another wrapper",
      "Walk away and leave the mess",
      "Put waste in the proper bin and set a good example",
    ],
    answer: 2,
    lesson:
      "Younger children may copy what they see. Our actions can inspire others.",
    prevention: "Keep the playground clean and use the bins.",
  },
  {
    scene: "teasing",
    title: "Unkind words",
    story: "One student keeps teasing and making fun of another student.",
    question: "Which action shows kindness?",
    choices: [
      "Join in the teasing",
      "Support the student and tell a trusted teacher if it continues",
      "Laugh along",
    ],
    answer: 1,
    lesson:
      "Kind words matter. Support someone who is being teased and seek help from a trusted adult.",
    prevention:
      "Treat everyone with respect and speak up safely when someone is being hurt.",
  },
  {
    scene: "park",
    title: "Peace at the park",
    story:
      "A group of students are making noise in a public park and disturbing people doing yoga nearby.",
    question: "What is the considerate choice?",
    choices: [
      "Lower the noise and respect the people around you",
      "Make even more noise",
      "Disturb the group on purpose",
    ],
    answer: 0,
    lesson:
      "Public places are shared by everyone. We should respect other people's activities.",
    prevention: "Play considerately and respect quiet spaces.",
  },
];

const kindnessLeaves = [
  "Greet someone with a smile",
  "Wait patiently for my turn",
  "Share space with others",
  "Help a classmate",
  "Keep my classroom clean",
  "Turn off unused lights",
  "Use kind words",
  "Include someone in a game",
  "Save water",
  "Respect school helpers",
  "Put waste in the bin",
  "Listen when others speak",
];

const perspectives = [
  {
    id: "wheelchair",
    title: "A student using a wheelchair",
    color: "blue",
    scene: "A school day with accessible paths",
    easy: "A clear ramp, wide doorway and helpful classmates.",
    hard: "A blocked pathway, steps without a ramp or desks placed too close together.",
    smile: "Friends include me in games and make sure I can join activities.",
    worry: "I may worry when I cannot reach a classroom or move around easily.",
    action: "Keep pathways clear and make school spaces accessible.",
  },
  {
    id: "language",
    title: "A student who speaks a different mother tongue",
    color: "yellow",
    scene: "A school day with new words and new friends",
    easy: "Friends speak slowly, explain unfamiliar words and include me.",
    hard: "I may find it difficult to understand instructions or join conversations.",
    smile: "A classmate helps me understand and invites me to play.",
    worry: "I may worry that others will laugh if I say a word differently.",
    action: "Be patient, welcoming and respectful of different languages.",
  },
  {
    id: "worker",
    title: "A sanitation worker at school",
    color: "green",
    scene: "A school day helping everyone",
    easy: "People use bins properly and keep shared spaces tidy.",
    hard: "Litter, careless waste disposal and people not respecting the work.",
    smile: "Students greet me kindly and appreciate my work.",
    worry:
      "I may worry when people leave messes or treat my work disrespectfully.",
    action:
      "Keep places clean and treat every worker with dignity and respect.",
  },
];

const rolePlays = [
  {
    title: "Kindness in a difficult situation",
    roles: [
      "A student who needs help",
      "A friend who notices",
      "A classmate nearby",
    ],
    prompt:
      "Act out a moment when someone is left out or having a difficult day. Show how a kind friend can help.",
    takeaway: "Kindness can make someone feel safe, welcome and included.",
  },
  {
    title: "Solving a water-wastage problem",
    roles: [
      "A student who notices a leaking tap",
      "Two team members",
      "A teacher",
    ],
    prompt:
      "Act out how a team notices water wastage, informs a teacher and helps spread awareness.",
    takeaway: "Working together can help solve problems in our school.",
  },
  {
    title: "Including a shy classmate",
    roles: ["A shy classmate", "A welcoming student", "A group of friends"],
    prompt:
      "Act out how you can invite a shy classmate to join a game or group activity.",
    takeaway: "A small invitation can help someone feel that they belong.",
  },
];

const surveyQuestions = [
  "What is one thing that makes you happy at school?",
  "What is one thing that could be improved?",
  "What is one kind thing you saw today?",
];

const surveyChoices = [
  ["Friends", "Learning", "Playtime", "Helpful teachers"],
  [
    "Cleaner spaces",
    "More greenery",
    "Better facilities",
    "More inclusive activities",
  ],
  ["Helping a friend", "Sharing", "Kind words", "Keeping the school clean"],
];

function WhatWeDoMatters() {
  const [tab, setTab] = useState("welcome");
  const [storyStage, setStoryStage] = useState(0);
  const [storyPlaying, setStoryPlaying] = useState(true);

  const [situationIndex, setSituationIndex] = useState(0);
  const [situationAnswer, setSituationAnswer] = useState(null);
  const [situationScore, setSituationScore] = useState(0);
  const [situationDone, setSituationDone] = useState(false);
  const [situationTime, setSituationTime] = useState(12);

  const [leaves, setLeaves] = useState([]);
  const [leafIndex, setLeafIndex] = useState(0);

  const [classroomChoices, setClassroomChoices] = useState([]);
  const [perspectiveIndex, setPerspectiveIndex] = useState(0);
  const [perspectiveStage, setPerspectiveStage] = useState(0);

  const [principalChoices, setPrincipalChoices] = useState([]);
  const [roleIndex, setRoleIndex] = useState(0);
  const [roleStage, setRoleStage] = useState(0);

  const [surveyPerson, setSurveyPerson] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState({});
  const [surveyQuestion, setSurveyQuestion] = useState(0);
  const [surveyDone, setSurveyDone] = useState(false);

  const [speechBlocks, setSpeechBlocks] = useState([]);
  const [finalDone, setFinalDone] = useState(false);
  const [letterIdeas, setLetterIdeas] = useState([]);
  const [communityChoice, setCommunityChoice] = useState("");
  const welcomeScenes = [
    {
      title: "Our actions matter",
      text: "The way we behave at school, at home and in public places affects how people feel.",
      tag: "EVERY ACTION COUNTS",
    },
    {
      title: "Make places peaceful and welcoming",
      text: "Our behaviour can make a place happy and welcoming—or uncomfortable and unpleasant.",
      tag: "RESPECT EVERYONE",
    },
    {
      title: "Kindness is something we do",
      text: "We show respect by waiting our turn, using kind words, helping someone and keeping places clean.",
      tag: "SMALL ACTIONS · BIG DIFFERENCE",
    },
  ];

  const currentSituation = situations[situationIndex];
  const currentPerspective = perspectives[perspectiveIndex];
  const currentRole = rolePlays[roleIndex];

  useEffect(() => {
    if (tab !== "welcome" || !storyPlaying) return undefined;
    const timer = window.setInterval(() => {
      setStoryStage((current) => {
        if (current === welcomeScenes.length - 1) {
          setStoryPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [tab, storyPlaying, welcomeScenes.length]);

  useEffect(() => {
    if (tab !== "situations" || situationAnswer !== null || situationDone)
      return undefined;
    if (situationTime <= 0) {
      setSituationAnswer(-1);
      return undefined;
    }
    const timer = window.setTimeout(
      () => setSituationTime((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [tab, situationTime, situationAnswer, situationDone]);

  useEffect(() => {
    if (situationAnswer === null || situationDone) return undefined;
    const timer = window.setTimeout(() => {
      if (situationIndex === situations.length - 1) {
        setSituationDone(true);
      } else {
        setSituationIndex((value) => value + 1);
        setSituationAnswer(null);
        setSituationTime(12);
      }
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [situationAnswer, situationDone, situationIndex]);

  useEffect(() => {
    if (tab !== "perspective") return undefined;
    const timer = window.setInterval(() => {
      setPerspectiveStage((value) => (value + 1) % 4);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [tab, perspectiveIndex]);

  function chooseSituation(index) {
    if (situationAnswer !== null) return;
    setSituationAnswer(index);
    if (index === currentSituation.answer) {
      setSituationScore((value) => value + 1);
    }
  }

  function restartSituations() {
    setSituationIndex(0);
    setSituationAnswer(null);
    setSituationScore(0);
    setSituationDone(false);
    setSituationTime(12);
  }

  function addLeaf() {
    if (leaves.length >= 12) return;
    const leaf = kindnessLeaves[leafIndex % kindnessLeaves.length];
    if (leaves.includes(leaf)) {
      setLeafIndex((value) => value + 1);
      return;
    }
    setLeaves((value) => [...value, leaf]);
    setLeafIndex((value) => value + 1);
  }

  function toggleClassroomChoice(choice) {
    setClassroomChoices((current) =>
      current.includes(choice)
        ? current.filter((item) => item !== choice)
        : [...current, choice],
    );
  }

  function togglePrincipalChoice(choice) {
    setPrincipalChoices((current) => {
      if (current.includes(choice))
        return current.filter((item) => item !== choice);
      if (current.length >= 3) return current;
      return [...current, choice];
    });
  }

  function selectSurveyAnswer(choice) {
    const key = `${surveyPerson}-${surveyQuestion}`;
    setSurveyAnswers((current) => ({ ...current, [key]: choice }));
    if (surveyQuestion < 2) {
      window.setTimeout(() => setSurveyQuestion((value) => value + 1), 450);
    } else if (surveyPerson < 5) {
      window.setTimeout(() => {
        setSurveyPerson((value) => value + 1);
        setSurveyQuestion(0);
      }, 450);
    } else {
      window.setTimeout(() => setSurveyDone(true), 450);
    }
  }

  const surveyCount = Object.keys(surveyAnswers).length;

  const speechOptions = [
    "A school where everyone feels safe",
    "A school full of kindness and respect",
    "A school with clean spaces and greenery",
    "A school where everyone is included",
    "A school where students help one another",
    "A school where we save water and electricity",
  ];

  function toggleSpeechBlock(block) {
    setSpeechBlocks((current) =>
      current.includes(block)
        ? current.filter((item) => item !== block)
        : [...current, block],
    );
  }

  const principalOptions = [
    "Create more accessible pathways and spaces",
    "Plant trees and create a butterfly garden",
    "Keep classrooms and playgrounds clean",
    "Make sure drinking water is safe and available",
    "Encourage kindness and inclusion",
    "Improve school safety and traffic awareness",
    "Reduce waste and save water",
  ];

  const classroomOptions = [
    "Clean and tidy",
    "Bright and well-lit",
    "Green plants nearby",
    "Friendly and inclusive",
    "Enough space to move",
    "Quiet and comfortable",
    "Helpful classmates",
  ];

  return (
    <div className="wm">
      <header className="wm-hero">
        <div className="wm-hero-copy">
          <span className="wm-eyebrow">CHAPTER 4 · TOPIC 8</span>
          <h1>
            What We Do
            <br />
            <em>Matters!</em>
          </h1>
          <h2>Happiness Makers</h2>
          <p>
            Every kind action makes a difference. Become a Happiness Maker and
            help make your school, home and community a better place.
          </p>
          <button className="wm-primary" onClick={() => setTab("welcome")}>
            Start my mission <span>→</span>
          </button>
          <div className="wm-hero-tags">
            <span>Kindness</span>
            <span>Respect</span>
            <span>Responsibility</span>
          </div>
        </div>
        <div className="wm-hero-art" aria-hidden="true">
          <div className="wm-art-sun" />
          <div className="wm-art-cloud cloud-a" />
          <div className="wm-art-cloud cloud-b" />
          <div className="wm-art-tree">
            <i />
            <i />
            <i />
            <b />
          </div>
          <div className="wm-art-school">
            <div className="wm-art-roof" />
            <div className="wm-art-building">
              <i />
              <i />
              <i />
              <b />
            </div>
            <span>OUR HAPPY SCHOOL</span>
          </div>
          <div className="wm-art-ground" />
          <div className="wm-art-child child-a">
            <i />
            <b />
          </div>
          <div className="wm-art-child child-b">
            <i />
            <b />
          </div>
          <div className="wm-art-heart">♥</div>
          <div className="wm-art-spark spark-a">✦</div>
          <div className="wm-art-spark spark-b">✧</div>
        </div>
      </header>

      <nav className="wm-tabs">
        {[
          ["welcome", "01", "Our Actions"],
          ["situations", "02", "Kindness Game"],
          ["happiness", "03", "Happiness Tree"],
          ["classroom", "04", "Happy Classroom"],
          ["perspective", "05", "Walk in Their Shoes"],
          ["principal", "06", "Principal for a Day"],
          ["roleplay", "07", "Role-play Studio"],
          ["survey", "08", "School Survey"],
          ["speech", "09", "Dream School Speech"],
        ].map(([id, number, label]) => (
          <button
            key={id}
            className={tab === id ? "active" : ""}
            onClick={() => setTab(id)}
          >
            <span>{number}</span>
            {label}
          </button>
        ))}
      </nav>

      {tab === "welcome" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">MISSION 01 · EVERY ACTION COUNTS</span>
            <h2>What kind of place do we create?</h2>
            <p>
              Watch the scenes and discover how our everyday behaviour affects
              others.
            </p>
          </div>
          <div className="wm-story">
            <div className={`wm-story-art story-${storyStage}`}>
              <div className="wm-story-sky" />
              <div className="wm-story-building">
                <div />
                <i />
                <i />
                <b />
              </div>
              <div className="wm-story-tree">
                <i />
                <i />
                <b />
              </div>
              <div className="wm-story-ground" />
              <div className="wm-story-people">
                <i />
                <i />
                <i />
              </div>
              <div className="wm-story-heart">♥</div>
              <span className="wm-story-tag">
                {welcomeScenes[storyStage].tag}
              </span>
            </div>
            <div className="wm-story-copy">
              <div className="wm-story-progress">
                {welcomeScenes.map((scene, index) => (
                  <button
                    key={scene.title}
                    className={
                      index === storyStage
                        ? "current"
                        : index < storyStage
                          ? "done"
                          : ""
                    }
                    onClick={() => {
                      setStoryStage(index);
                      setStoryPlaying(false);
                    }}
                    aria-label={`Show scene ${index + 1}`}
                  />
                ))}
              </div>
              <span className="wm-kicker">SCENE {storyStage + 1} OF 3</span>
              <h3>{welcomeScenes[storyStage].title}</h3>
              <p>{welcomeScenes[storyStage].text}</p>
              <div className="wm-kind-note">
                <strong>Remember this!</strong>
                <span>
                  Respect and kindness are shown through our actions, not just
                  our words.
                </span>
              </div>
              <div className="wm-controls">
                <button
                  className="wm-secondary"
                  onClick={() => {
                    setStoryStage(0);
                    setStoryPlaying(true);
                  }}
                >
                  ↺ Replay
                </button>
                <button
                  className="wm-primary"
                  onClick={() => setStoryPlaying((value) => !value)}
                >
                  {storyPlaying ? "Ⅱ Pause" : "▶ Continue"}
                </button>
                <button
                  className="wm-next"
                  onClick={() => {
                    setStoryStage((value) => (value + 1) % 3);
                    setStoryPlaying(false);
                  }}
                >
                  Next →
                </button>
              </div>
              <small>
                {storyPlaying
                  ? "The story advances automatically."
                  : "Explore at your own pace."}
              </small>
            </div>
          </div>
          <div className="wm-values">
            <article>
              <span className="wm-value-art value-turn" />
              <strong>Wait for your turn</strong>
              <p>Give everyone a fair chance.</p>
            </article>
            <article>
              <span className="wm-value-art value-words" />
              <strong>Use kind words</strong>
              <p>Speak politely and respectfully.</p>
            </article>
            <article>
              <span className="wm-value-art value-help" />
              <strong>Help someone</strong>
              <p>Notice when someone needs support.</p>
            </article>
            <article>
              <span className="wm-value-art value-clean" />
              <strong>Keep places clean</strong>
              <p>Care for the spaces we share.</p>
            </article>
          </div>
        </section>
      )}

      {tab === "situations" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">
              ACTIVITY 6 · GROUP DISCUSSION GAME
            </span>
            <h2>The Kindness Detective</h2>
            <p>
              Five everyday situations. Choose a helpful action and learn how to
              prevent the problem.
            </p>
          </div>
          {!situationDone ? (
            <div className="wm-game">
              <div className="wm-game-top">
                <span>CASE {situationIndex + 1} / 5</span>
                <div className="wm-case-dots">
                  {situations.map((item, index) => (
                    <i
                      key={item.title}
                      className={
                        index < situationIndex
                          ? "done"
                          : index === situationIndex
                            ? "current"
                            : ""
                      }
                    />
                  ))}
                </div>
                <span className="wm-countdown">
                  {situationAnswer === null ? `${situationTime}s` : "✓"}
                </span>
              </div>
              <div className={`wm-case-scene scene-${currentSituation.scene}`}>
                <div className="wm-scene-backdrop" />
                <div className="wm-scene-object">
                  <i />
                  <b />
                </div>
                <div className="wm-scene-people">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="wm-scene-spark">✦</div>
                <span>CASE FILE · {currentSituation.title.toUpperCase()}</span>
              </div>
              <h3>{currentSituation.title}</h3>
              <p className="wm-case-story">{currentSituation.story}</p>
              <strong className="wm-question">
                {currentSituation.question}
              </strong>
              <div className="wm-options">
                {currentSituation.choices.map((choice, index) => (
                  <button
                    key={choice}
                    disabled={situationAnswer !== null}
                    className={
                      situationAnswer === index
                        ? index === currentSituation.answer
                          ? "correct"
                          : "wrong"
                        : situationAnswer !== null &&
                            index === currentSituation.answer
                          ? "show-correct"
                          : ""
                    }
                    onClick={() => chooseSituation(index)}
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    {choice}
                  </button>
                ))}
              </div>
              {situationAnswer !== null && (
                <div
                  className={`wm-feedback ${situationAnswer === currentSituation.answer ? "good" : "try"}`}
                >
                  <strong>
                    {situationAnswer === currentSituation.answer
                      ? "Great thinking!"
                      : situationAnswer === -1
                        ? "Time to learn the helpful action!"
                        : "Let's try to make a kinder choice."}
                  </strong>
                  <p>{currentSituation.lesson}</p>
                  <div>
                    <b>How can we prevent it?</b> {currentSituation.prevention}
                  </div>
                  <small>Next case starts automatically…</small>
                </div>
              )}
              <div className="wm-game-bottom">
                <span>Score: {situationScore} / 5</span>
                <button className="wm-secondary" onClick={restartSituations}>
                  ↺ Restart game
                </button>
              </div>
            </div>
          ) : (
            <div className="wm-complete">
              <div className="wm-medal">♥</div>
              <span className="wm-kicker">KINDNESS DETECTIVE COMPLETE</span>
              <h3>You made thoughtful choices!</h3>
              <strong className="wm-score">{situationScore} / 5</strong>
              <p>
                Activity 6 is based on discussing what we would do and how we
                can prevent these situations. Discuss each case with your
                classmates too.
              </p>
              <button className="wm-primary" onClick={restartSituations}>
                Play again ↺
              </button>
            </div>
          )}
          <div className="wm-group-task">
            <strong>Classroom group activity</strong>
            <p>
              Form five groups. Each group can take one situation, discuss what
              they would do and how to prevent it. One student from each group
              can share the ideas with the class.
            </p>
          </div>
        </section>
      )}

      {tab === "happiness" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">LET US REFLECT · ACTIVITY 2</span>
            <h2>Grow a Happiness Tree</h2>
            <p>
              Every leaf represents one small action that can make school a
              happier place.
            </p>
          </div>
          <div className="wm-tree-layout">
            <div className="wm-tree-canvas">
              <div className="wm-tree-sun" />
              <div className="wm-tree-trunk" />
              <div className="wm-tree-crown crown-one" />
              <div className="wm-tree-crown crown-two" />
              <div className="wm-tree-crown crown-three" />
              {leaves.map((leaf, index) => (
                <span
                  key={`${leaf}-${index}`}
                  className={`wm-tree-leaf leaf-${index % 12}`}
                  title={leaf}
                >
                  ♥
                </span>
              ))}
              <div className="wm-tree-ground" />
              <div className="wm-tree-title">OUR HAPPINESS TREE</div>
              {leaves.length === 0 && (
                <div className="wm-tree-empty">Let's grow our first leaf!</div>
              )}
            </div>
            <div className="wm-tree-panel">
              <span className="wm-kicker">ONE KIND ACTION AT A TIME</span>
              <h3>Add a happiness leaf</h3>
              <p>Choose an action and watch your tree grow.</p>
              <div className="wm-leaf-suggestion">
                <span>♥</span>
                <div>
                  <small>YOUR NEXT LEAF</small>
                  <strong>
                    {kindnessLeaves[leafIndex % kindnessLeaves.length]}
                  </strong>
                </div>
              </div>
              <button
                className="wm-primary"
                disabled={leaves.length >= 12}
                onClick={addLeaf}
              >
                + Add this leaf
              </button>
              <div className="wm-tree-count">
                <strong>{leaves.length}</strong>
                <span>of 12 happiness leaves added</span>
              </div>
              <div className="wm-tree-progress">
                <span style={{ width: `${(leaves.length / 12) * 100}%` }} />
              </div>
              {leaves.length === 12 && (
                <div className="wm-feedback good">
                  <strong>Your tree is blooming!</strong>
                  <p>Keep practising these actions every day.</p>
                </div>
              )}
              <button
                className="wm-secondary"
                onClick={() => {
                  setLeaves([]);
                  setLeafIndex(0);
                }}
              >
                Start a new tree ↺
              </button>
            </div>
          </div>
          <div className="wm-activity-note">
            <strong>Try this with your class</strong>
            <p>
              Draw a large tree on a wall or chart paper. Every student adds a
              leaf with one small action that makes school happier—just like the
              textbook activity.
            </p>
          </div>
        </section>
      )}

      {tab === "classroom" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">LET US REFLECT · ACTIVITY 1</span>
            <h2>Design a Happy Classroom</h2>
            <p>
              Imagine the nicest classroom in your school. Choose the things
              that make it special.
            </p>
          </div>
          <div className="wm-classroom-layout">
            <div className="wm-classroom-scene">
              <div className="wm-classroom-window">
                <i />
                <i />
              </div>
              <div className="wm-classroom-board">WELCOME, EVERYONE!</div>
              <div className="wm-classroom-desk desk-a" />
              <div className="wm-classroom-desk desk-b" />
              <div className="wm-classroom-plant">
                <i />
                <b />
              </div>
              <div className="wm-classroom-door" />
              <div className="wm-classroom-floor" />
              {classroomChoices.length > 0 && (
                <div className="wm-classroom-glow">
                  A HAPPY PLACE IS GROWING!
                </div>
              )}
            </div>
            <div className="wm-classroom-panel">
              <span className="wm-kicker">PICK THE HAPPY FEATURES</span>
              <h3>What makes a classroom nice?</h3>
              <p>Select the features you think matter.</p>
              <div className="wm-choice-chips">
                {classroomOptions.map((choice) => (
                  <button
                    key={choice}
                    className={
                      classroomChoices.includes(choice) ? "selected" : ""
                    }
                    onClick={() => toggleClassroomChoice(choice)}
                  >
                    <span>{classroomChoices.includes(choice) ? "✓" : "+"}</span>
                    {choice}
                  </button>
                ))}
              </div>
              <div className="wm-choice-summary">
                <strong>{classroomChoices.length} features selected</strong>
                <p>
                  {classroomChoices.length
                    ? classroomChoices.join(" · ")
                    : "Your choices will appear here."}
                </p>
              </div>
              <button
                className="wm-secondary"
                onClick={() => setClassroomChoices([])}
              >
                Clear choices ↺
              </button>
            </div>
          </div>
          <div className="wm-activity-note">
            <strong>Look around your real school</strong>
            <p>
              Which classroom do you think is the nicest, and why? Compare your
              ideas with your classmates.
            </p>
          </div>
        </section>
      )}

      {tab === "perspective" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">LET US REFLECT · ACTIVITY 5</span>
            <h2>Walk in Their Shoes</h2>
            <p>
              Imagine a school day from someone else's point of view.
              Understanding others helps us make school welcoming for everyone.
            </p>
          </div>
          <div
            className={`wm-perspective perspective-${currentPerspective.color}`}
          >
            <div className="wm-perspective-visual">
              <div className="wm-perspective-sun" />
              <div className="wm-perspective-school">
                <div />
                <i />
                <i />
                <b />
              </div>
              <div
                className={`wm-perspective-person person-${currentPerspective.id}`}
              >
                <i />
                <b />
              </div>
              <div className="wm-perspective-path" />
              <div className="wm-perspective-bubble">
                {
                  [
                    "A day at school…",
                    "What feels easy?",
                    "What feels difficult?",
                    "What makes me smile?",
                  ][perspectiveStage]
                }
              </div>
            </div>
            <div className="wm-perspective-copy">
              <span className="wm-kicker">CHOOSE A PERSPECTIVE</span>
              <div className="wm-perspective-switch">
                {perspectives.map((person, index) => (
                  <button
                    key={person.id}
                    className={perspectiveIndex === index ? "active" : ""}
                    onClick={() => {
                      setPerspectiveIndex(index);
                      setPerspectiveStage(0);
                    }}
                  >
                    {person.title}
                  </button>
                ))}
              </div>
              <h3>{currentPerspective.title}</h3>
              <p>{currentPerspective.scene}</p>
              <div className="wm-perspective-detail">
                {perspectiveStage === 0 && (
                  <>
                    <strong>Imagine this school day</strong>
                    <p>
                      Think about moving around school, joining activities and
                      meeting other people.
                    </p>
                  </>
                )}
                {perspectiveStage === 1 && (
                  <>
                    <strong>What might feel easy?</strong>
                    <p>{currentPerspective.easy}</p>
                  </>
                )}
                {perspectiveStage === 2 && (
                  <>
                    <strong>What might feel difficult?</strong>
                    <p>{currentPerspective.hard}</p>
                  </>
                )}
                {perspectiveStage === 3 && (
                  <>
                    <strong>What might make this student smile?</strong>
                    <p>{currentPerspective.smile}</p>
                  </>
                )}
              </div>
              <div className="wm-perspective-controls">
                <div className="wm-story-progress">
                  {[0, 1, 2, 3].map((stage) => (
                    <button
                      key={stage}
                      className={
                        stage === perspectiveStage
                          ? "current"
                          : stage < perspectiveStage
                            ? "done"
                            : ""
                      }
                      onClick={() => setPerspectiveStage(stage)}
                    />
                  ))}
                </div>
                <button
                  className="wm-primary"
                  onClick={() =>
                    setPerspectiveStage((value) => (value + 1) % 4)
                  }
                >
                  Next scene →
                </button>
              </div>
              <div className="wm-kind-note">
                <strong>How can we help?</strong>
                <span>{currentPerspective.action}</span>
              </div>
            </div>
          </div>
          <div className="wm-activity-note">
            <strong>Textbook diary activity</strong>
            <p>
              Choose one of these three perspectives and imagine a full day at
              school. Think about what the person feels, what is easy or hard,
              and what makes them smile or worry. Share your ideas with your
              class or create a diary entry with your teacher.
            </p>
          </div>
        </section>
      )}

      {tab === "principal" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">LET US REFLECT · ACTIVITY 6</span>
            <h2>Principal for a Day</h2>
            <p>
              You are the principal! Choose exactly three changes to make your
              school happier, safer and greener.
            </p>
          </div>
          <div className="wm-principal">
            <div className="wm-principal-art">
              <div className="wm-principal-sun" />
              <div className="wm-principal-building">
                <i />
                <i />
                <b />
              </div>
              <div className="wm-principal-person">
                <i />
                <b />
              </div>
              <div className="wm-principal-sign">PRINCIPAL'S OFFICE</div>
              <div className="wm-principal-ground" />
            </div>
            <div className="wm-principal-panel">
              <span className="wm-kicker">YOUR SCHOOL · YOUR IDEAS</span>
              <h3>Pick your three changes</h3>
              <div className="wm-principal-count">
                {principalChoices.length} / 3 selected
              </div>
              <div className="wm-choice-chips principal-chips">
                {principalOptions.map((choice) => (
                  <button
                    key={choice}
                    disabled={
                      !principalChoices.includes(choice) &&
                      principalChoices.length >= 3
                    }
                    className={
                      principalChoices.includes(choice) ? "selected" : ""
                    }
                    onClick={() => togglePrincipalChoice(choice)}
                  >
                    <span>{principalChoices.includes(choice) ? "✓" : "+"}</span>
                    {choice}
                  </button>
                ))}
              </div>
              <div className="wm-principal-result">
                <strong>Your principal's plan</strong>
                {principalChoices.length ? (
                  principalChoices.map((choice, index) => (
                    <span key={choice}>
                      {index + 1}. {choice}
                    </span>
                  ))
                ) : (
                  <p>Choose three ideas to build your plan.</p>
                )}
              </div>
              <button
                className="wm-secondary"
                onClick={() => setPrincipalChoices([])}
              >
                Reset plan ↺
              </button>
            </div>
          </div>
        </section>
      )}

      {tab === "roleplay" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">LET US REFLECT · ACTIVITY 7</span>
            <h2>Role-play Studio</h2>
            <p>
              Work in groups of 4–5. Pick a scene, choose your roles and act it
              out!
            </p>
          </div>
          <div className="wm-role-layout">
            <div className="wm-role-scene">
              <div className="wm-role-stage">
                <div className="wm-role-curtain curtain-left" />
                <div className="wm-role-curtain curtain-right" />
                <div className="wm-role-spotlight" />
                <div className="wm-role-characters">
                  <i />
                  <i />
                  <i />
                </div>
                <span>YOUR CLASSROOM STAGE</span>
              </div>
              <div className="wm-role-selector">
                {rolePlays.map((role, index) => (
                  <button
                    key={role.title}
                    className={roleIndex === index ? "active" : ""}
                    onClick={() => {
                      setRoleIndex(index);
                      setRoleStage(0);
                    }}
                  >
                    Scene {index + 1}
                  </button>
                ))}
              </div>
            </div>
            <div className="wm-role-copy">
              <span className="wm-kicker">
                SCENE {roleIndex + 1} · GROUP PERFORMANCE
              </span>
              <h3>{currentRole.title}</h3>
              <p>{currentRole.prompt}</p>
              <strong>Choose your characters</strong>
              <div className="wm-role-cast">
                {currentRole.roles.map((role, index) => (
                  <span key={role}>
                    <b>{index + 1}</b>
                    {role}
                  </span>
                ))}
              </div>
              <div className="wm-role-step">
                <span>AFTER THE ROLE-PLAY</span>
                <strong>
                  {roleStage === 0
                    ? "What did you see?"
                    : roleStage === 1
                      ? "What was inspiring?"
                      : "Could this happen in real life?"}
                </strong>
                <p>
                  {roleStage === 0
                    ? "Describe the actions and behaviour you noticed."
                    : roleStage === 1
                      ? currentRole.takeaway
                      : "Think of a similar situation that could happen at school or in your community."}
                </p>
                <div className="wm-story-progress">
                  {[0, 1, 2].map((stage) => (
                    <button
                      key={stage}
                      className={
                        stage === roleStage
                          ? "current"
                          : stage < roleStage
                            ? "done"
                            : ""
                      }
                      onClick={() => setRoleStage(stage)}
                    />
                  ))}
                </div>
                <button
                  className="wm-primary"
                  onClick={() => setRoleStage((value) => (value + 1) % 3)}
                >
                  Next reflection →
                </button>
              </div>
            </div>
          </div>
          <div className="wm-activity-note">
            <strong>Group instruction</strong>
            <p>
              Make groups of four or five. Perform the selected scene, then
              discuss what you saw, what was inspiring and whether it could
              happen in real life.
            </p>
          </div>
        </section>
      )}

      {tab === "survey" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">LET US REFLECT · ACTIVITY 9</span>
            <h2>Happiness at School Survey</h2>
            <p>
              Ask five students and one teacher these three questions. Record
              their responses and discover what makes your school happy.
            </p>
          </div>
          {!surveyDone ? (
            <div className="wm-survey">
              <div className="wm-survey-top">
                <span>PERSON {surveyPerson + 1} OF 6</span>
                <div className="wm-survey-progress">
                  {Array.from({ length: 6 }, (_, index) => (
                    <i
                      key={index}
                      className={
                        index < surveyPerson
                          ? "done"
                          : index === surveyPerson
                            ? "current"
                            : ""
                      }
                    />
                  ))}
                </div>
                <span>{surveyCount}/18</span>
              </div>
              <div className="wm-survey-person">
                <div className="wm-survey-avatar">
                  {surveyPerson === 5 ? "T" : String(surveyPerson + 1)}
                </div>
                <div>
                  <small>ASKING</small>
                  <strong>
                    {surveyPerson === 5
                      ? "One teacher"
                      : `Student ${surveyPerson + 1}`}
                  </strong>
                </div>
              </div>
              <div className="wm-survey-question">
                <span>QUESTION {surveyQuestion + 1} OF 3</span>
                <h3>{surveyQuestions[surveyQuestion]}</h3>
                <p>Choose the response shared by this person.</p>
                <div className="wm-survey-options">
                  {surveyChoices[surveyQuestion].map((choice) => (
                    <button
                      key={choice}
                      onClick={() => selectSurveyAnswer(choice)}
                    >
                      <span>＋</span>
                      {choice}
                    </button>
                  ))}
                </div>
              </div>
              <div className="wm-survey-footer">
                <span>Responses are recorded in this activity only.</span>
                <strong>
                  {surveyPerson === 5 ? "Teacher" : "Student"} ·{" "}
                  {surveyQuestion + 1}/3
                </strong>
              </div>
            </div>
          ) : (
            <div className="wm-complete">
              <div className="wm-medal">✓</div>
              <span className="wm-kicker">SURVEY COMPLETE</span>
              <h3>You collected 18 responses!</h3>
              <p>
                You have recorded three answers from five students and one
                teacher in this practice survey.
              </p>
              <div className="wm-survey-results">
                {surveyQuestions.map((question, qIndex) => (
                  <div key={question}>
                    <strong>{question}</strong>
                    <p>
                      {Object.entries(surveyAnswers)
                        .filter(([key]) => key.endsWith(`-${qIndex}`))
                        .map(([, value]) => value)
                        .join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
              <button
                className="wm-primary"
                onClick={() => {
                  setSurveyPerson(0);
                  setSurveyQuestion(0);
                  setSurveyAnswers({});
                  setSurveyDone(false);
                }}
              >
                Start a new survey ↺
              </button>
            </div>
          )}
          <div className="wm-activity-note">
            <strong>Take it to your classroom</strong>
            <p>
              This prototype uses sample response choices to demonstrate
              recording. For the real textbook activity, ask five students and
              one teacher, record their actual responses, and present what you
              learned to the class.
            </p>
          </div>
        </section>
      )}

      {tab === "speech" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">LET US REFLECT · ACTIVITY 8</span>
            <h2>Build Your Dream School Speech</h2>
            <p>
              Prepare ideas for a one-minute morning assembly speech titled “My
              Dream School”.
            </p>
          </div>
          <div className="wm-speech-layout">
            <div className="wm-speech-art">
              <div className="wm-speech-sun" />
              <div className="wm-speech-school">
                <i />
                <i />
                <b />
              </div>
              <div className="wm-speech-mic">
                <i />
                <b />
              </div>
              <div className="wm-speech-ground" />
              <span>GOOD MORNING, EVERYONE!</span>
            </div>
            <div className="wm-speech-panel">
              <span className="wm-kicker">SPEECH BUILDER</span>
              <h3>What makes your dream school special?</h3>
              <p>Select the ideas you want to include in your speech.</p>
              <div className="wm-speech-options">
                {speechOptions.map((option) => (
                  <button
                    key={option}
                    className={speechBlocks.includes(option) ? "selected" : ""}
                    onClick={() => toggleSpeechBlock(option)}
                  >
                    <span>{speechBlocks.includes(option) ? "✓" : "+"}</span>
                    {option}
                  </button>
                ))}
              </div>
              <div className="wm-speech-preview">
                <strong>My Dream School – speech ideas</strong>
                {speechBlocks.length ? (
                  <ol>
                    {speechBlocks.map((block) => (
                      <li key={block}>{block}</li>
                    ))}
                  </ol>
                ) : (
                  <p>Choose some ideas to build your speech outline.</p>
                )}
              </div>
              <button
                className="wm-secondary"
                onClick={() => setSpeechBlocks([])}
              >
                Clear outline ↺
              </button>
            </div>
          </div>
          <div className="wm-activity-note">
            <strong>Now prepare your one-minute speech</strong>
            <p>
              Use your selected ideas to explain what makes your dream school
              special, who helps keep it that way, and what every student can
              do. Practise delivering it in your morning assembly.
            </p>
          </div>
        </section>
      )}

      {tab === "letter" && (
        <section className="wm-section">
          <div className="wm-heading">
            <span className="wm-kicker">
              LET US REFLECT · ACTIVITIES 3 AND 4
            </span>
            <h2>My School, My Happy Place</h2>
            <p>
              Think about the happy things at school and how you can spread them
              beyond the school gates.
            </p>
          </div>

          <div className="wm-letter-layout">
            <div className="wm-letter-card">
              <div className="wm-letter-top">
                <span>✉</span>
                <div>
                  <small>A LETTER TO MY TEACHER</small>
                  <strong>My School — My Happy Place</strong>
                </div>
              </div>
              <p>What would you like your teacher to know about your school?</p>
              <div className="wm-letter-choices">
                {[
                  "My friends make me happy.",
                  "I enjoy learning new things.",
                  "I feel safe and cared for.",
                  "I love the plants and greenery.",
                  "I like helping others.",
                  "I want everyone to feel included.",
                ].map((idea) => (
                  <button
                    key={idea}
                    className={letterIdeas.includes(idea) ? "selected" : ""}
                    onClick={() =>
                      setLetterIdeas((current) =>
                        current.includes(idea)
                          ? current.filter((item) => item !== idea)
                          : [...current, idea],
                      )
                    }
                  >
                    <span>{letterIdeas.includes(idea) ? "✓" : "+"}</span>
                    {idea}
                  </button>
                ))}
              </div>
              <div className="wm-letter-preview">
                <strong>My letter ideas</strong>
                {letterIdeas.length ? (
                  <ul>
                    {letterIdeas.map((idea) => (
                      <li key={idea}>{idea}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Choose some ideas to plan your letter.</p>
                )}
              </div>
              <div className="wm-activity-note">
                <strong>Now write your letter</strong>
                <p>
                  Use your ideas to write a letter to your teacher titled “My
                  School — My Happy Place”. Share what you enjoy and what could
                  make school even better.
                </p>
              </div>
            </div>

            <div className="wm-community-card">
              <span className="wm-kicker">TAKE KINDNESS BEYOND SCHOOL</span>
              <h3>Where will you spread happiness?</h3>
              <p>Choose one place and think of an action you can take there.</p>
              <div className="wm-community-options">
                {[
                  [
                    "home",
                    "At home",
                    "Help with small tasks, speak kindly and share responsibilities.",
                  ],
                  [
                    "neighbourhood",
                    "In my neighbourhood",
                    "Keep shared spaces clean and be considerate of neighbours.",
                  ],
                  [
                    "community",
                    "In my community",
                    "Help others, respect everyone and take part in helpful activities.",
                  ],
                ].map(([id, title, description]) => (
                  <button
                    key={id}
                    className={communityChoice === id ? "selected" : ""}
                    onClick={() => setCommunityChoice(id)}
                  >
                    <strong>{title}</strong>
                    <span>{description}</span>
                    {communityChoice === id && <i>✓ Your choice</i>}
                  </button>
                ))}
              </div>
              {communityChoice && (
                <div className="wm-community-result">
                  <strong>A happiness promise!</strong>
                  <p>
                    I will spread kindness{" "}
                    {communityChoice === "home"
                      ? "at home"
                      : communityChoice === "neighbourhood"
                        ? "in my neighbourhood"
                        : "in my community"}{" "}
                    through small, thoughtful actions.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <footer className="wm-footer">
        <div className="wm-footer-heart">♥</div>
        <div>
          <strong>Make every place a happy place!</strong>
          <p>
            Kindness, respect and care begin with the choices we make every day.
          </p>
        </div>
        <button
          onClick={() => {
            setTab("welcome");
            setStoryStage(0);
            setStoryPlaying(true);
          }}
        >
          Replay mission ↺
        </button>
      </footer>
    </div>
  );
}

export default WhatWeDoMatters;
