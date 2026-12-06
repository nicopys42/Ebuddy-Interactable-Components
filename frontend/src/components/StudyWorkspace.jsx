import React, { useState, useRef, useEffect } from 'react';
import {
  BookOpen,
  LayoutGrid,
  Sparkles,
  Mic,
  AudioLines,
  ArrowUp,
  ChevronDown,
  Check,
} from 'lucide-react';
import ScientificInquiryLab from './class9_science/Chapter1/ScientificInquiryLab';
import CellsJourney from './class9_science/Chapter2/2.0 Cell';
import CellStudy21 from './class9_science/Chapter2/2.1 Cell';

const TRY_ASKING_PROMPTS = [
  'Explain chemical displacement reactions',
  'How does photosynthesis work?',
  "What are Newton's laws of motion?",
];

const getQuickChips = (subject) => [
  `Explain an important ${subject} concept`,
  'Show a real-life example',
  'Ask me a quick check-in question',
];

export default function StudyWorkspace({
  classLevel,
  subject,
  bookTitle,
  books,
  onSelectBook,
  canvasOpen,
  onToggleCanvas,
  studyCards,
  onSendPrompt,
  onResetSession,
}) {
  const [inputValue, setInputValue] = useState('');
  const [bookMenuOpen, setBookMenuOpen] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [selectedCh2Topic, setSelectedCh2Topic]= useState('2.0');
  const [listening, setListening] = useState(false);
  const bookRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (bookRef.current && !bookRef.current.contains(e.target)) {
        setBookMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSendPrompt(trimmed);
    setInputValue('');
  }

  return (
    <section className="workspace" aria-label="Study workspace">
      <div className="workspace-subheader">
        <div className="book-selector-wrapper" ref={bookRef}>
          <button
            type="button"
            className="book-selector"
            onClick={() => setBookMenuOpen((prev) => !prev)}
          >
            <span className="book-icon-badge">
              <BookOpen size={14} />
            </span>
            <span>{bookTitle}</span>
            <ChevronDown size={13} />
          </button>

          {bookMenuOpen && (
            <div className="dropdown-menu" style={{ minWidth: '215px' }}>
              {books.map((book) => (
                <button
                  key={book}
                  type="button"
                  className={`dropdown-item ${book === bookTitle ? 'selected' : ''}`}
                  onClick={() => {
                    onSelectBook(book);
                    setBookMenuOpen(false);
                  }}
                >
                  <span>{book}</span>
                  {book === bookTitle && <Check size={13} color="#10b981" />}
                </button>
              ))}
            </div>
          )}
        </div>
        {String(classLevel) === '9' && subject?.toLowerCase().includes('science') && (
  <>
    <select
      className="book-selector"
      value={selectedChapter}
      onChange={(e) => {
        const nextChapter = Number(e.target.value);
        setSelectedChapter(nextChapter);
        if (!canvasOpen) {
          onToggleCanvas();
        }
      }}
      aria-label="Select Class 9 Science chapter"
    >
      <option value={1}>Chapter 1 · Scientific Inquiry</option>
      <option value={2}>Chapter 2 · Cells</option>
    </select>

    {/* Sub-dropdown goes right here where your cursor is */}
    {selectedChapter === 2 && (
      <select
        className="book-selector"
        value={selectedCh2Topic}
        onChange={(e) => {
          setSelectedCh2Topic(e.target.value);
          if (!canvasOpen) {
            onToggleCanvas();
          }
        }}
        aria-label="Select Chapter 2 topic"
      >
        <option value="2.0">2.0 · Cells Intro</option>
        <option value="2.1">2.1 · How to Study Cells?</option>
      </select>
    )}
  </>
)}
        
   


        <button
          type="button"
          className={`canvas-btn ${canvasOpen ? 'active' : ''}`}
          onClick={onToggleCanvas}
        >
          <LayoutGrid size={14} />
          <span>Canvas</span>
        </button>
      </div>

      <div className="workspace-center">
        {canvasOpen ? (
          <div className="canvas-panel">
            <div className="study-stream-header">
              <strong>Interactive Study Canvas — {bookTitle}</strong>
              <button
                type="button"
                className="reset-session-btn"
                onClick={onToggleCanvas}
              >
                Close Canvas
              </button>
            </div>
            <div className="canvas-grid-area"
            style = {{
              width:'100%',
              minHeight: '380px',
              display: 'block',
              overflowY: 'auto',
            }}
            >
             {String(classLevel) === '9' && subject?.toLowerCase().includes('science') ? (
    <>
   
    {selectedChapter===1&&(<ScientificInquiryLab/>)}
     {selectedChapter===2&&<CellsJourney/>}
     {selectedChapter === 2 && selectedCh2Topic === '2.1' && <CellStudy21 />}
     </>
  ) : (
    <>Scratchpad &amp; diagram board ready for Class {classLevel} {subject}.</>
  )}
            </div>
          </div>
        ) : studyCards.length === 0 ? (
          <div className="welcome-card">
            <div className="welcome-badge">
              <Sparkles size={22} strokeWidth={1.8} />
            </div>

            <h1 className="welcome-title">Welcome to your study session</h1>
            <p className="welcome-subtitle">
              Ask Leela any question in the chat or use voice to generate
              interactive, step-by-step study cards with balanced equations,
              diagrams, and quizzes.
            </p>

            <div className="try-asking-label">TRY ASKING:</div>

            <div className="example-prompts">
              {TRY_ASKING_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="example-pill"
                  onClick={() => onSendPrompt(prompt)}
                >
                  &ldquo;{prompt}&rdquo;
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="study-stream">
            <div className="study-stream-header">
              <span>
                Study Session · Class {classLevel} {subject}
              </span>
              <button
                type="button"
                className="reset-session-btn"
                onClick={onResetSession}
              >
                New Session
              </button>
            </div>

            {studyCards.map((item) => (
              <React.Fragment key={item.id}>
                <div className="study-user-bubble">{item.question}</div>
                <div className="study-card">
                  <div className="study-card-tag">
                    <Sparkles size={12} />
                    <span>{item.tag}</span>
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.summary}</p>
                  {item.equation && (
                    <div className="study-equation">{item.equation}</div>
                  )}
                </div>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      <div className="input-dock">
        <div className="quick-chips">
          {getQuickChips(subject).map((chip) => (
            <button
              key={chip}
              type="button"
              className="quick-chip"
              onClick={() => onSendPrompt(chip)}
            >
              {chip}
            </button>
          ))}
        </div>

        <form className="composer-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="composer-input"
            placeholder="Ask anything about this page or equation..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />

          <button
            type="button"
            className={`composer-icon-btn ${listening ? 'listening' : ''}`}
            onClick={() => setListening((prev) => !prev)}
            title={listening ? 'Stop microphone' : 'Voice input'}
            aria-label="Microphone"
          >
            <Mic size={16} />
          </button>

          <button
            type="button"
            className="composer-icon-btn"
            onClick={() => onSendPrompt('Start a voice walkthrough for this chapter')}
            title="Live voice mode"
            aria-label="Voice waveform"
          >
            <AudioLines size={16} />
          </button>

          <button
            type="submit"
            className={`send-btn ${inputValue.trim() ? 'ready' : ''}`}
            aria-label="Send message"
            title="Send"
          >
            <ArrowUp size={16} />
          </button>
        </form>
      </div>
    </section>
  );
}
