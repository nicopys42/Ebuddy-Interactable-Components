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
import WonderOfScienceLab from './class6_science/WonderOfScienceLab.jsx';
import DiversityLab from './class6_science/DiversityLab.jsx';
import NutrientLab from './class6_science/NutrientLab.jsx';
import MagnetLab from './class6_science/MagnetLab.jsx';
import MeasurementLab from './class6_science/MeasurementLab';
import MaterialsLab from './class6_science/MaterialsLab';
import TemperatureLab from './class6_science/TemperatureLab';
import WaterStatesLab from './class6_science/WaterStatesLab.jsx';
import SeparationLab from './class6_science/SeparationLab.jsx';
import LivingCreaturesLab from './class6_science/LivingCreaturesLab.jsx';
import NatureTreasuresLab from './class6_science/NatureTreasuresLab.jsx';
import BeyondEarthLab from './class6_science/BeyondEarthLab.jsx';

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
  const [listening, setListening] = useState(false);
  const [selectedClass6Chapter, setSelectedClass6Chapter] = useState('ch1');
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

        <button
          type="button"
          className={`canvas-btn ${canvasOpen ? 'active' : ''}`}
          onClick={onToggleCanvas}
        >
          <LayoutGrid size={14} />
          <span>Canvas</span>
        </button>
      </div>

      {/* Scrollable Main Area with Guaranteed Clearance Above Floating Input Dock */}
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
              <strong>Interactive Study Canvas — {bookTitle}</strong>
              <button
                type="button"
                className="reset-session-btn"
                onClick={onToggleCanvas}
              >
                Close Canvas
              </button>
            </div>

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
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>
                Class 6 Curiosity Labs (Ch 1–12):
              </span>
              {[
                { id: 'ch1', label: 'Ch 1: Wonder of Science' },
                { id: 'ch2', label: 'Ch 2: Living Diversity' },
                { id: 'ch3', label: 'Ch 3: Mindful Eating' },
                { id: 'ch4', label: 'Ch 4: Exploring Magnets' },
                { id: 'ch5', label: 'Ch 5: Length & Motion' },
                { id: 'ch6', label: 'Ch 6: Materials' },
                { id: 'ch7', label: 'Ch 7: Temperature' },
                { id: 'ch8', label: 'Ch 8: States of Water' },
                { id: 'ch9', label: 'Ch 9: Separation Methods' },
                { id: 'ch10', label: 'Ch 10: Living Creatures' },
                { id: 'ch11', label: "Ch 11: Nature's Treasures" },
                { id: 'ch12', label: 'Ch 12: Beyond Earth' },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedClass6Chapter(ch.id)}
                  style={{
                    padding: '5px 11px',
                    fontSize: '12px',
                    fontWeight: selectedClass6Chapter === ch.id ? 600 : 500,
                    borderRadius: '7px',
                    border:
                      selectedClass6Chapter === ch.id
                        ? '1px solid #10b981'
                        : '1px solid #cbd5e1',
                    background: selectedClass6Chapter === ch.id ? '#ecfdf5' : '#ffffff',
                    color: selectedClass6Chapter === ch.id ? '#065f46' : '#334155',
                    cursor: 'pointer',
                  }}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            <div
              className="canvas-grid-area"
              style={{
                display: 'block',
                width: '100%',
                height: 'auto',
                overflow: 'visible',
              }}
            >
              {selectedClass6Chapter === 'ch1' && <WonderOfScienceLab />}
              {selectedClass6Chapter === 'ch2' && <DiversityLab />}
              {selectedClass6Chapter === 'ch3' && <NutrientLab />}
              {selectedClass6Chapter === 'ch4' && <MagnetLab />}
              {selectedClass6Chapter === 'ch5' && <MeasurementLab />}
              {selectedClass6Chapter === 'ch6' && <MaterialsLab />}
              {selectedClass6Chapter === 'ch7' && <TemperatureLab />}
              {selectedClass6Chapter === 'ch8' && <WaterStatesLab />}
              {selectedClass6Chapter === 'ch9' && <SeparationLab />}
              {selectedClass6Chapter === 'ch10' && <LivingCreaturesLab />}
              {selectedClass6Chapter === 'ch11' && <NatureTreasuresLab />}
              {selectedClass6Chapter === 'ch12' && <BeyondEarthLab />}
            </div>

            {/* Bottom spacer ensuring full scroll above floating input-dock */}
            <div style={{ height: '180px', width: '100%', flexShrink: 0 }} aria-hidden="true" />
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
          <div className="study-stream" style={{ paddingBottom: '180px' }}>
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