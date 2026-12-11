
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

// Chapter 2 Components.
import AcidBaseLab from './acid-base-lab/AcidBaseLab.jsx';
import RedroseIndicator from './acid-base-lab/RedroseIndicator.jsx';
import TurmericIndicator from './acid-base-lab/TurmericIndicator.jsx';
import NeutralisationReaction from './acid-base-lab/NeutralisationReaction.jsx';

// Chapter 12 Components
import RevolutionOfEarth from './chapter12/revolutionOfEarth.jsx';
import RotationOfEarth from './chapter12/rotationOfEarth.jsx';

const TRY_ASKING_PROMPTS = [
  'Explain acids, bases and salts',
  'What is the difference between rotation and revolution?',
  'How does Earth cause seasons?',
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
  const [listening, setListening] = useState(false);

  const [selectedChapter, setSelectedChapter] = useState('ch2');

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

  const CHAPTERS = [
    { id: 'ch2', label: 'Chapter 2: 2.1.1 Litmus as an Indicator' },
    { id: 'ch2-redrose', label: 'Chapter 2: 2.1.2 Red Rose as an Indicator' },
    { id: 'ch2-turmeric', label: 'Chapter 2: 2.1.3 Turmeric as an Indicator' },
    { id: 'ch2-neutralisation', label: 'Chapter 2: 2.2 Neutralisation Reaction' },
    { id: 'ch12-rotation', label: 'Chapter 12: Rotation of Earth' },
    { id: 'ch12-revolution', label: 'Chapter 12: Revolution of Earth' },
  ];

  return (
    <section
      className="workspace"
      aria-label="Study workspace"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <div className="workspace-subheader" style={{ flexShrink: 0 }}>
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
                  className={`dropdown-item ${
                    book === bookTitle ? 'selected' : ''
                  }`}
                  onClick={() => {
                    onSelectBook(book);
                    setBookMenuOpen(false);
                  }}
                >
                  <span>{book}</span>

                  {book === bookTitle && (
                    <Check size={13} color="#10b981" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className={`canvas-btn ${canvasOpen ? 'active' : ''}`}
          onClick={onToggleCanvas}
        >
          <LayoutGrid size={14} />
          <span>Canvas</span>
        </button>
      </div>

      {/* Scrollable Main Area */}

      <div
        className="workspace-center"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          alignItems: canvasOpen ? 'stretch' : undefined,
          justifyContent: canvasOpen ? 'flex-start' : undefined,
          paddingBottom: '210px',
        }}
      >
        {canvasOpen ? (
          <div
            className="canvas-panel"
            style={{
              width: '100%',
              maxWidth: '100%',
              height: 'auto',
              maxHeight: 'none',
              overflow: 'visible',
              paddingBottom: '40px',
            }}
          >
            <div className="study-stream-header">
              <strong>
                Interactive Study Canvas — {bookTitle}
              </strong>

              <button
                type="button"
                className="reset-session-btn"
                onClick={onToggleCanvas}
              >
                Close Canvas
              </button>
            </div>

            {/* Chapter Selector */}

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '12px',
                padding: '8px 10px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#475569',
                }}
              >
                Class 7 Science Labs:
              </span>

              {CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChapter(ch.id)}
                  style={{
                    padding: '5px 11px',
                    fontSize: '12px',
                    fontWeight:
                      selectedChapter === ch.id ? 600 : 500,
                    borderRadius: '7px',
                    border:
                      selectedChapter === ch.id
                        ? '1px solid #10b981'
                        : '1px solid #cbd5e1',
                    background:
                      selectedChapter === ch.id
                        ? '#ecfdf5'
                        : '#ffffff',
                    color:
                      selectedChapter === ch.id
                        ? '#065f46'
                        : '#334155',
                    cursor: 'pointer',
                  }}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            {/* Interactive Components */}

            <div
              className="canvas-grid-area"
              style={{
                display: 'block',
                width: '100%',
                height: 'auto',
                overflow: 'visible',
              }}
            >
              {selectedChapter === 'ch2' && <AcidBaseLab />}

              {selectedChapter === 'ch2-redrose' && <RedroseIndicator />}


              {selectedChapter === 'ch2-turmeric' && <TurmericIndicator />}

              {selectedChapter === 'ch2-neutralisation' && <NeutralisationReaction />}
              
              {selectedChapter === 'ch12-rotation' && (
                <RotationOfEarth />
              )}

              {selectedChapter === 'ch12-revolution' && (
                <RevolutionOfEarth />
              )}
            </div>

            {/* Bottom Spacer */}

            <div
              style={{
                height: '180px',
                width: '100%',
                flexShrink: 0,
              }}
              aria-hidden="true"
            />
          </div>
        ) : studyCards.length === 0 ? (
          <div className="welcome-card">
            <div className="welcome-badge">
              <Sparkles size={22} strokeWidth={1.8} />
            </div>

            <h1 className="welcome-title">
              Welcome to your study session
            </h1>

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
          <div
            className="study-stream"
            style={{ paddingBottom: '180px' }}
          >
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
                <div className="study-user-bubble">
                  {item.question}
                </div>

                <div className="study-card">
                  <div className="study-card-tag">
                    <Sparkles size={12} />
                    <span>{item.tag}</span>
                  </div>

                  <h4>{item.title}</h4>

                  <p>{item.summary}</p>

                  {item.equation && (
                    <div className="study-equation">
                      {item.equation}
                    </div>
                  )}
                </div>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* Input Dock */}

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

        <form
          className="composer-form"
          onSubmit={handleSubmit}
        >
          <input
            type="text"
            className="composer-input"
            placeholder="Ask anything about this page or equation..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />

          <button
            type="button"
            className={`composer-icon-btn ${
              listening ? 'listening' : ''
            }`}
            onClick={() => setListening((prev) => !prev)}
            title={listening ? 'Stop microphone' : 'Voice input'}
            aria-label="Microphone"
          >
            <Mic size={16} />
          </button>

          <button
            type="button"
            className="composer-icon-btn"
            onClick={() =>
              onSendPrompt(
                'Start a voice walkthrough for this chapter'
              )
            }
            title="Live voice mode"
            aria-label="Voice waveform"
          >
            <AudioLines size={16} />
          </button>

          <button
            type="submit"
            className={`send-btn ${
              inputValue.trim() ? 'ready' : ''
            }`}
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
