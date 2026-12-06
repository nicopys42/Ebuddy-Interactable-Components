import React, { useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import TopBar from "./components/TopBar.jsx";
import StudyWorkspace from "./components/StudyWorkspace.jsx";
import TutorPanel from "./components/TutorPanel.jsx";
import Class5 from "./components/classes/class5/Class5.jsx";
const INITIAL_TRANSCRIPT = [
  {
    role: "Session",
    text: "Started Class 10 Science study session with Leela.",
  },
  {
    role: "Leela",
    text: "Hello! I'd love to help you explore the Class 10 curriculum. Since we don't have the specific textbook open right now, let's try a different way: Is there a particular subject like Science, Maths, or Social Studies that interests you most? We can dive into any chapter from those subjects whenever you are ready!",
  },
];

const KNOWLEDGE_BASE = {
  "Explain chemical displacement reactions": {
    tag: "Chemistry · Study Card",
    title: "Chemical Displacement Reactions",
    summary:
      "A more reactive element displaces a less reactive element from its aqueous salt compound. For example, iron displaces copper from copper sulphate solution, turning it from blue to pale green.",
    equation: "Fe(s) + CuSO4(aq)  ->  FeSO4(aq) + Cu(s)",
    reply:
      "Great choice! In a displacement reaction, a stronger reactive metal takes the place of a weaker one in a compound. Notice how Iron (Fe) displaces Copper (Cu) in CuSO4.",
  },
  "How does photosynthesis work?": {
    tag: "Biology · Study Card",
    title: "Photosynthesis in Plants",
    summary:
      "Chlorophyll in plant leaves captures sunlight to convert carbon dioxide and water into glucose and oxygen inside chloroplasts.",
    equation: "6CO2 + 6H2O + Sunlight  ->  C6H12O6 + 6O2",
    reply:
      "Photosynthesis converts light energy into chemical energy stored in glucose, releasing oxygen as a byproduct!",
  },
  "What are Newton's laws of motion?": {
    tag: "Physics · Study Card",
    title: "Newton's Three Laws of Motion",
    summary:
      "1) Inertia: objects keep their state of motion unless acted upon by a net force. 2) F = ma. 3) Every action has an equal and opposite reaction.",
    equation: "F = m * a   |   F_AB = -F_BA",
    reply:
      "Newton's laws explain everything from why seatbelts matter (inertia) to how rockets launch (action-reaction)!",
  },
  "Chapter 1: Water — The Essence of Life": {
    tag: "The World Around Us · Chapter 1",
    title: "Water — The Essence of Life",

    summary: `
    Water is essential for all living beings.
    Most of Earth's water is salty, and only a
    small amount is freshwater.

    In this chapter, we explore:
    1. Sources of freshwater
    2. Different forms of water
    3. The water cycle
    4. Groundwater
    5. Freshwater habitats
    6. Conservation of water
  `,

    equation: null,

    reply: `
    Hello! Let's begin Chapter 1: Water — The
    Essence of Life.

    Before we start, can you tell me why water
    is important for living beings?

    Let's explore this chapter step by step!
  `,
  },
};

export default function App() {
  const [activeNav, setActiveNav] = useState("tutor");
  const [classLevel, setClassLevel] = useState("10");
  const [edition, setEdition] = useState("Current (2024)");
  const [subject, setSubject] = useState("Science");
  const [connected, setConnected] = useState(false);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [studyCards, setStudyCards] = useState([]);
  const [transcript, setTranscript] = useState(INITIAL_TRANSCRIPT);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const books = [
    `NCERT ${subject} Class ${classLevel}`,
    `NCERT Exemplar ${subject} ${classLevel}`,
    `Quick Revision Notes (${subject})`,
  ];
  const [selectedBook, setSelectedBook] = useState(books[0]);

  function handleChangeClass(nextClass) {
    setClassLevel(nextClass);
    setSelectedBook(`NCERT ${subject} Class ${nextClass}`);
  }

  function handleChangeSubject(nextSubject) {
    setSubject(nextSubject);
    setSelectedBook(`NCERT ${nextSubject} Class ${classLevel}`);
  }

  function handleSendPrompt(promptText) {
    const preset = KNOWLEDGE_BASE[promptText];
    const card = preset
      ? {
          id: Date.now(),
          question: promptText,
          tag: preset.tag,
          title: preset.title,
          summary: preset.summary,
          equation: preset.equation,
        }
      : {
          id: Date.now(),
          question: promptText,
          tag: `${subject} · Class ${classLevel}`,
          title: promptText,
          summary: `Here is a quick breakdown for "${promptText}" in ${selectedBook}. Ask follow-up questions to generate equations, examples, or a short quiz.`,
          equation: null,
        };

    const tutorReply = preset
      ? preset.reply
      : `Let's explore "${promptText}" together! Tell me which part you'd like to practice first—concept overview, worked example, or a quick quiz.`;

    setCanvasOpen(false);
    setStudyCards((prev) => [...prev, card]);
    setTranscript((prev) => [
      ...prev,
      { role: "You", text: promptText },
      { role: "Leela", text: tutorReply },
    ]);

    setIsSpeaking(true);
    setTimeout(() => setIsSpeaking(false), 1800);
  }

  function handleResetSession() {
    setStudyCards([]);
    setCanvasOpen(false);
    setTranscript(INITIAL_TRANSCRIPT);
  }

  return (
    <div className="app-shell">
      <Sidebar activeNav={activeNav} onSelectNav={setActiveNav} />

      <div className="main-column">
        <TopBar
          classLevel={classLevel}
          onChangeClass={handleChangeClass}
          edition={edition}
          onChangeEdition={setEdition}
          subject={subject}
          onChangeSubject={handleChangeSubject}
          connected={connected}
          onToggleConnection={() => setConnected((prev) => !prev)}
          onResetSession={handleResetSession}
        />

        <main className="content-split">
          <StudyWorkspace
            classLevel={classLevel}
            subject={subject}
            bookTitle={selectedBook}
            books={books}
            onSelectBook={setSelectedBook}
            canvasOpen={canvasOpen}
            onToggleCanvas={() => setCanvasOpen((prev) => !prev)}
            studyCards={studyCards}
            onSendPrompt={handleSendPrompt}
            onResetSession={handleResetSession}
            centerContent={classLevel === "5" ? <Class5 /> : null}
          />

          <TutorPanel
            collapsed={panelCollapsed}
            onToggleCollapse={() => setPanelCollapsed((prev) => !prev)}
            showHistory={showHistory}
            onToggleHistory={() => setShowHistory((prev) => !prev)}
            transcript={transcript}
            isSpeaking={isSpeaking}
          />
        </main>
      </div>
    </div>
  );
}
