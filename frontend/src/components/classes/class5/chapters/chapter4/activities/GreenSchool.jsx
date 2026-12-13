import React, { useMemo, useState } from "react";
import "./GreenSchool.css";

const missions = [
  {
    id: "explore",
    number: "01",
    title: "Explore",
    subtitle: "A green school",
    icon: "🏫",
  },
  {
    id: "teams",
    number: "02",
    title: "Investigate",
    subtitle: "Explorer teams",
    icon: "🔎",
  },
  {
    id: "map",
    number: "03",
    title: "Create",
    subtitle: "Map your school",
    icon: "🗺️",
  },
  {
    id: "reflect",
    number: "04",
    title: "Make a promise",
    subtitle: "My happy school",
    icon: "🌱",
  },
];

const teamData = [
  {
    id: "water",
    name: "Water Watchers",
    emoji: "💧",
    color: "blue",
    description: "They make sure every drop is used wisely.",
    questions: [
      "Are there any leaking taps?",
      "Is water being wasted?",
      "Are water tanks clean and covered?",
      "Are there wet places where mosquitoes could breed?",
    ],
    action: "Report leaking taps and remind everyone to close them properly.",
  },
  {
    id: "electricity",
    name: "Electricity Savers",
    emoji: "⚡",
    color: "yellow",
    description: "They help the school save electricity.",
    questions: [
      "Are lights and fans on when nobody is using them?",
      "Do classrooms use natural light?",
      "Which areas feel hottest and coolest during the day?",
    ],
    action: "Switch off lights and fans when they are not needed.",
  },
  {
    id: "waste",
    name: "Waste Warriors",
    emoji: "♻️",
    color: "green",
    description: "They help keep the school clean and manage waste.",
    questions: [
      "Where do you find litter?",
      "Are there enough dustbins?",
      "Are students using the bins?",
      "Are there separate bins for food waste and other waste?",
    ],
    action:
      "Use the correct bins and encourage others to keep the campus clean.",
  },
  {
    id: "green",
    name: "Green Guardians",
    emoji: "🌳",
    color: "emerald",
    description: "They care for plants, trees and tiny visitors.",
    questions: [
      "Are there trees and plants in the school?",
      "Who takes care of them?",
      "Where can we plant more?",
      "Do birds and butterflies visit these areas?",
      "Is there a compost pit in the school?",
    ],
    action: "Care for plants and find suitable places for more greenery.",
  },
  {
    id: "traffic",
    name: "Traffic Trackers",
    emoji: "🚸",
    color: "coral",
    description: "They observe the area outside the school gate.",
    questions: [
      "What happens outside the gate during arrival and exit?",
      "Is there a pedestrian crossing for children?",
      "Do vehicles speed in front of the school?",
    ],
    action:
      "Observe road safety and suggest ways to make the school gate safer.",
  },
];

const mapItems = [
  { id: "building", label: "Main building", emoji: "🏫", x: 45, y: 32 },
  { id: "playground", label: "Playground", emoji: "⚽", x: 75, y: 24 },
  { id: "garden", label: "Garden", emoji: "🌼", x: 20, y: 68 },
  { id: "tank", label: "Water tank", emoji: "🚰", x: 78, y: 72 },
  { id: "gate", label: "School gate", emoji: "🚪", x: 48, y: 88 },
];

const reflectionQuestions = [
  "What do I really like about my school?",
  "How can I make my school greener?",
  "If there is a difficulty at school, whom can I talk to or inform?",
];

function GreenSchool() {
  const [activeMission, setActiveMission] = useState("explore");
  const [visited, setVisited] = useState([]);
  const [activeTeam, setActiveTeam] = useState("water");
  const [teamAnswers, setTeamAnswers] = useState({});
  const [placedItems, setPlacedItems] = useState([]);
  const [selectedMapItem, setSelectedMapItem] = useState("building");
  const [reflections, setReflections] = useState(["", "", ""]);
  const [showCertificate, setShowCertificate] = useState(false);
  const [showMapHint, setShowMapHint] = useState(false);

  const activeTeamData = teamData.find((team) => team.id === activeTeam);

  const progress = useMemo(() => {
    const stages = [
      visited.length > 0,
      teamData.every((team) => teamAnswers[team.id]),
      placedItems.length === mapItems.length,
      reflections.every((answer) => answer.trim().length > 0),
    ];
    return Math.round((stages.filter(Boolean).length / 4) * 100);
  }, [visited, teamAnswers, placedItems, reflections]);

  const openMission = (id) => {
    setActiveMission(id);
    setVisited((old) => (old.includes(id) ? old : [...old, id]));
  };

  const addMapItem = () => {
    if (!placedItems.includes(selectedMapItem)) {
      setPlacedItems((old) => [...old, selectedMapItem]);
    }
  };

  const removeMapItem = (id) => {
    setPlacedItems((old) => old.filter((item) => item !== id));
  };

  const currentMapItems = mapItems.filter((item) =>
    placedItems.includes(item.id),
  );

  return (
    <main className="gs">
      <div className="gs-sky">
        <span className="gs-cloud gs-cloud-one">☁️</span>
        <span className="gs-cloud gs-cloud-two">☁️</span>
        <span className="gs-bird gs-bird-one">🕊️</span>
        <span className="gs-bird gs-bird-two">🐦</span>
      </div>

      <header className="gs-hero">
        <div className="gs-hero-copy">
          <span className="gs-eyebrow">CHAPTER 04 · TOPIC 01</span>
          <h1>
            Our School,
            <br />
            <em>Our Happy Place!</em>
          </h1>
          <p>
            Every school can become a happier, safer and greener place. Are you
            ready to become a School Explorer?
          </p>
          {/* <button className="gs-primary" onClick={() => openMission("explore")}>
            Let's explore <span>→</span>
          </button> */}
          <div className="gs-hero-note">🌱 Small actions. Big changes.</div>
        </div>

        <div
          className="gs-hero-art"
          aria-label="Illustration of a green school"
        >
          <div className="gs-sun">☀️</div>
          <div className="gs-rainbow">🌈</div>
          <div className="gs-school">
            <div className="gs-roof">🏫</div>
            <div className="gs-school-sign">OUR SCHOOL</div>
            <div className="gs-school-windows">
              <span>▣</span>
              <span>▣</span>
              <span>▣</span>
            </div>
            <div className="gs-school-door">🚪</div>
          </div>
          <div className="gs-tree gs-tree-left">🌳</div>
          <div className="gs-tree gs-tree-right">🌴</div>
          <div className="gs-flower gs-flower-one">🌻</div>
          <div className="gs-flower gs-flower-two">🌷</div>
          <div className="gs-grass"></div>
          <div className="gs-hero-character">🧒🏻</div>
          <div className="gs-speech">Let's make our school amazing!</div>
        </div>
      </header>

      <section className="gs-progress">
        <div>
          <span className="gs-progress-label">YOUR EXPLORER JOURNEY</span>
          <strong>{progress}% completed</strong>
        </div>
        <div className="gs-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>
      </section>

      <nav className="gs-missions" aria-label="Learning missions">
        {missions.map((mission) => (
          <button
            key={mission.id}
            className={`gs-mission ${activeMission === mission.id ? "active" : ""} ${visited.includes(mission.id) ? "visited" : ""}`}
            onClick={() => openMission(mission.id)}
          >
            <span className="gs-mission-icon">{mission.icon}</span>
            <span className="gs-mission-number">MISSION {mission.number}</span>
            <strong>{mission.title}</strong>
            <small>{mission.subtitle}</small>
            {visited.includes(mission.id) && (
              <span className="gs-visited">✓</span>
            )}
          </button>
        ))}
      </nav>

      {activeMission === "explore" && (
        <section className="gs-section gs-enter" key="explore">
          <div className="gs-section-heading">
            <span className="gs-kicker">MISSION 01 · LOOK AROUND</span>
            <h2>
              What makes a school <em>green?</em>
            </h2>
            <p>
              A green school is not just a school painted green. It is a place
              where everyone cares for the environment!
            </p>
          </div>

          <div className="gs-definition">
            <div className="gs-definition-icon">🌍</div>
            <div>
              <strong>A Green School</strong>
              <p>
                A school where we manage waste, save water, use electricity
                carefully, plant more trees and take care of them.
              </p>
            </div>
          </div>

          <h3 className="gs-subheading">
            Tap each school-care promise to discover it!
          </h3>
          <div className="gs-care-grid">
            {[
              {
                icon: "♻️",
                title: "Manage waste",
                detail:
                  "Use resources carefully and keep the school surroundings clean.",
                color: "green",
              },
              {
                icon: "💧",
                title: "Save water",
                detail: "Use water wisely. Do not let taps keep dripping.",
                color: "blue",
              },
              {
                icon: "💡",
                title: "Save electricity",
                detail:
                  "Use electricity carefully. Switch off lights and fans when not needed.",
                color: "yellow",
              },
              {
                icon: "🌳",
                title: "Grow greenery",
                detail:
                  "Plant more trees and take care of the plants already around us.",
                color: "pink",
              },
            ].map((item) => (
              <CareCard key={item.title} item={item} />
            ))}
          </div>

          <div className="gs-fact">
            <div className="gs-fact-stamp">
              DID
              <br />
              YOU
              <br />
              KNOW?
            </div>
            <div>
              <strong>Swachh Bharat Swachh Vidyalaya</strong>
              <p>
                It is part of the Swachh Bharat Mission. It focuses on clean and
                healthy schools through clean toilets, safe drinking water,
                proper waste management and hygiene education.
              </p>
              <p className="gs-fact-highlight">
                Every child has the right to study in a clean and safe
                environment!
              </p>
            </div>
          </div>

          <div className="gs-question">
            <span>💭</span>
            <div>
              <strong>Think about it!</strong>
              <p>
                Look around your school. Which of these four promises is your
                school already following? Which one needs more attention?
              </p>
            </div>
          </div>

          <button className="gs-next" onClick={() => openMission("teams")}>
            Meet the explorer teams <span>→</span>
          </button>
        </section>
      )}

      {activeMission === "teams" && (
        <section className="gs-section gs-enter" key="teams">
          <div className="gs-section-heading">
            <span className="gs-kicker">MISSION 02 · BECOME A DETECTIVE</span>
            <h2>
              Be a School <em>Explorer!</em>
            </h2>
            <p>
              You and your classmates can form teams. Each team observes one
              part of the school and thinks of ways to improve it.
            </p>
          </div>

          <div className="gs-team-layout">
            <div className="gs-team-list">
              {teamData.map((team) => (
                <button
                  key={team.id}
                  className={`gs-team-tab ${team.color} ${activeTeam === team.id ? "selected" : ""}`}
                  onClick={() => setActiveTeam(team.id)}
                >
                  <span>{team.emoji}</span>
                  <strong>{team.name}</strong>
                  <span className="gs-team-arrow">→</span>
                </button>
              ))}
            </div>

            <div className={`gs-team-detail ${activeTeamData.color}`}>
              <div className="gs-team-big-icon">{activeTeamData.emoji}</div>
              <span className="gs-kicker">YOUR EXPLORER TEAM</span>
              <h3>{activeTeamData.name}</h3>
              <p>{activeTeamData.description}</p>
              <h4>What should your team observe?</h4>
              <ul>
                {activeTeamData.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
              <div className="gs-team-action">
                <strong>🌟 Team action</strong>
                <p>{activeTeamData.action}</p>
              </div>
              <button
                className={`gs-mark-team ${teamAnswers[activeTeam] ? "done" : ""}`}
                onClick={() =>
                  setTeamAnswers((old) => ({
                    ...old,
                    [activeTeam]: !old[activeTeam],
                  }))
                }
              >
                {teamAnswers[activeTeam]
                  ? "✓ Team explored!"
                  : "I've explored this team"}
              </button>
            </div>
          </div>

          <div className="gs-team-tip">
            <span>🧠</span>
            <p>
              <strong>Explorer tip:</strong> Before exploring, each group should
              decide what to observe. After exploring, sit together and discuss
              what you found, what concerned you, what surprised you and what
              made you proud.
            </p>
          </div>

          <button className="gs-next" onClick={() => openMission("map")}>
            Let's map our school <span>→</span>
          </button>
        </section>
      )}

      {activeMission === "map" && (
        <section className="gs-section gs-enter" key="map">
          <div className="gs-section-heading">
            <span className="gs-kicker">MISSION 03 · TEXTBOOK ACTIVITY 1</span>
            <h2>
              Draw a map of <em>your school!</em>
            </h2>
            <p>
              Imagine you are looking down at your school from the sky. Where
              would you find each place?
            </p>
          </div>

          <div className="gs-activity-banner">
            <span>🗺️</span>
            <div>
              <strong>Your mission</strong>
              <p>
                Walk around your school and create its map. Include the main
                building, playground, garden, water tanks, school gate and
                pathways connecting the buildings.
              </p>
            </div>
          </div>

          <div className="gs-map-workspace">
            <div className="gs-map-toolbar">
              <div>
                <strong>My School Map</strong>
                <small>Choose a feature and add it to your map.</small>
              </div>
              <span className="gs-map-count">
                {placedItems.length}/{mapItems.length} places added
              </span>
            </div>

            <div className="gs-map-canvas">
              <div className="gs-map-grid"></div>
              <div className="gs-map-path gs-path-one"></div>
              <div className="gs-map-path gs-path-two"></div>
              <div className="gs-map-path gs-path-three"></div>
              <div className="gs-map-label">MY SCHOOL CAMPUS</div>
              <div className="gs-map-north">N ↑</div>
              {currentMapItems.map((item) => (
                <button
                  key={item.id}
                  className={`gs-map-marker marker-${item.id}`}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  onClick={() => removeMapItem(item.id)}
                  title="Click to remove"
                >
                  <span>{item.emoji}</span>
                  <small>{item.label}</small>
                </button>
              ))}
              {placedItems.length === 0 && (
                <div className="gs-map-empty">
                  <span>🏫</span>
                  <strong>Your school map starts here!</strong>
                  <small>Add places using the buttons below.</small>
                </div>
              )}
            </div>

            <div className="gs-map-builder">
              <div>
                <strong>Choose a place to add</strong>
                <small>Tap each one to place it on your map.</small>
              </div>
              <div className="gs-map-choices">
                {mapItems.map((item) => (
                  <button
                    key={item.id}
                    disabled={placedItems.includes(item.id)}
                    className={selectedMapItem === item.id ? "chosen" : ""}
                    onClick={() => setSelectedMapItem(item.id)}
                  >
                    <span>{item.emoji}</span>
                    {item.label}
                    {placedItems.includes(item.id) && <b>✓</b>}
                  </button>
                ))}
              </div>
              <button
                className="gs-primary gs-add-place"
                onClick={addMapItem}
                disabled={placedItems.includes(selectedMapItem)}
              >
                Add to my map +
              </button>
              <p className="gs-map-instruction">
                Tip: Click a placed marker on the map to remove it and try
                again. The dotted paths show how pathways can connect places.
              </p>
            </div>
          </div>

          <button
            className="gs-hint-toggle"
            onClick={() => setShowMapHint((old) => !old)}
          >
            💡{" "}
            {showMapHint ? "Hide map reminder" : "What should my map include?"}
          </button>
          {showMapHint && (
            <div className="gs-hint-panel">
              Your map should show the main building, playground, garden, water
              tanks, school gate and pathways connecting the buildings. You can
              also add other important places you notice in your own school.
            </div>
          )}

          {placedItems.length === mapItems.length && (
            <div className="gs-success">
              <span>🎉</span>
              <div>
                <strong>Wonderful work, School Explorer!</strong>
                <p>
                  You have included all five important places from the textbook
                  activity.
                </p>
              </div>
            </div>
          )}

          <button className="gs-next" onClick={() => openMission("reflect")}>
            Finish my explorer journey <span>→</span>
          </button>
        </section>
      )}

      {activeMission === "reflect" && (
        <section className="gs-section gs-enter" key="reflect">
          <div className="gs-section-heading">
            <span className="gs-kicker">MISSION 04 · THINK AND SHARE</span>
            <h2>
              My School, <em>My Happy Place!</em>
            </h2>
            <p>
              A good explorer does not just observe. A good explorer thinks
              about how to make things better!
            </p>
          </div>

          <div className="gs-reflection-intro">
            <span>✏️</span>
            <div>
              <strong>Let's reflect</strong>
              <p>
                Write your own thoughts. There are no single correct answers!
              </p>
            </div>
          </div>

          <div className="gs-reflection-list">
            {reflectionQuestions.map((question, index) => (
              <label className="gs-reflection-card" key={question}>
                <span className="gs-reflection-number">{index + 1}</span>
                <strong>{question}</strong>
                <textarea
                  value={reflections[index]}
                  onChange={(event) =>
                    setReflections((old) =>
                      old.map((value, i) =>
                        i === index ? event.target.value : value,
                      ),
                    )
                  }
                  placeholder="Write your thoughts here..."
                  rows={3}
                />
              </label>
            ))}
          </div>

          <div className="gs-promise">
            <div className="gs-promise-plant">🌱</div>
            <div>
              <span className="gs-kicker">MY LITTLE PROMISE</span>
              <h3>One small action can make a big difference.</h3>
              <p>
                Choose one thing you can do to make your school a happier, safer
                or greener place.
              </p>
            </div>
          </div>

          <div className="gs-final-actions">
            <button
              className="gs-primary"
              onClick={() => setShowCertificate(true)}
            >
              Complete my mission ✨
            </button>
            <span>{progress}% of your explorer journey completed</span>
          </div>
        </section>
      )}

      {showCertificate && (
        <div
          className="gs-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Explorer completion"
        >
          <div className="gs-certificate">
            <button
              className="gs-modal-close"
              onClick={() => setShowCertificate(false)}
              aria-label="Close"
            >
              ×
            </button>
            <div className="gs-confetti">🌟 🌿 🎉 🌼</div>
            <div className="gs-certificate-icon">🏅</div>
            <span className="gs-kicker">MISSION COMPLETE</span>
            <h2>
              You're a<br />
              <em>School Explorer!</em>
            </h2>
            <p>
              You explored what makes a school green, met the explorer teams,
              created a school map and thought about making your school a
              happier place.
            </p>
            <strong className="gs-certificate-promise">
              Keep caring. Keep exploring. Keep growing! 🌱
            </strong>
            <button
              className="gs-primary"
              onClick={() => setShowCertificate(false)}
            >
              Back to my school
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function CareCard({ item }) {
  const [open, setOpen] = useState(false);

  return (
    <button
      className={`gs-care-card ${item.color} ${open ? "expanded" : ""}`}
      onClick={() => setOpen((old) => !old)}
      aria-expanded={open}
    >
      <span className="gs-care-icon">{item.icon}</span>
      <strong>{item.title}</strong>
      <span className="gs-care-hint">
        {open ? "Tap to close ↑" : "Tap to discover ↓"}
      </span>
      {open && <p>{item.detail}</p>}
    </button>
  );
}

export default GreenSchool;
