import React, { useState, useRef, useEffect } from 'react';
import {
  BookOpen,
  LayoutGrid,
  Sparkles,
  Mic,
  ArrowUp,
  ChevronDown,
  Check,
} from 'lucide-react';
import ReflectionGame from './class10_science/physics/ReflectionGame.jsx';
import GeometricOpticsSimulation from './class10_science/physics/GeometricOpticsSimulation.jsx';
import RefractionExplorer from './class10_science/physics/RefractionExplorer.jsx';
import { startVoiceRecognition } from '../services/speechService.js';

const TRY_ASKING_PROMPTS = [
  'Explain chemical displacement reactions',
  'How does photosynthesis work?',
  "What are Newton's laws of motion?",
];

const GEOMETRIC_OPTICS_TOPICS = new Set([
  'reflection-of-light',
  'spherical-mirrors',
  'image-formation-by-spherical-mirrors',
  'spherical-mirror-ray-diagrams',
  'mirror-sign-convention',
  'mirror-formula-and-magnification',
  'refraction-of-light',
  'refraction-through-glass-slab',
  'refractive-index',
  'refraction-by-spherical-lenses',
  'image-formation-by-lenses',
  'lens-ray-diagrams',
  'lens-sign-convention',
  'lens-formula-and-magnification',
  'power-of-a-lens',
]);

const REFRACTION_TOPICS = new Set([
  'refraction-of-light',
  'refraction-through-glass-slab',
  'refractive-index',
  'refraction-by-spherical-lenses',
  'image-formation-by-lenses',
  'lens-ray-diagrams',
  'lens-sign-convention',
  'lens-formula-and-magnification',
  'power-of-a-lens',
]);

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
  chapters,
  activeChapter,
  onSelectChapter,
  topics,
  activeTopic,
  onSelectTopic,
  requestStatus,
  requestError,
}) {
  const [inputValue, setInputValue] = useState('');
  const [bookMenuOpen, setBookMenuOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const bookRef = useRef(null);
  const recognitionRef = useRef(null);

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

  function toggleVoiceInput() {
    setVoiceError('');
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    try {
      recognitionRef.current = startVoiceRecognition({
        onTranscript: (text) => setInputValue((previous) => `${previous}${previous ? ' ' : ''}${text}`),
        onError: (message) => setVoiceError(String(message)),
        onEnd: () => setListening(false),
      });
      setListening(true);
    } catch (error) {
      setVoiceError(error instanceof Error ? error.message : 'Voice input failed.');
    }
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

        <div className="lesson-selectors">
          <label className="lesson-select-label">
            <span>CHAPTER</span>
            <select
              value={activeChapter?.chapterId || ''}
              onChange={(event) => onSelectChapter(event.target.value)}
            >
              {chapters.map((chapter) => (
                <option key={chapter.chapterId} value={chapter.chapterId}>
                  {chapter.chapterId.replace('chapter-', '')} · {chapter.title}
                </option>
              ))}
            </select>
          </label>

          <label className="lesson-select-label">
            <span>TOPIC</span>
            <select
              value={activeTopic?.topicId || ''}
              onChange={(event) => onSelectTopic(event.target.value)}
              disabled={topics.length === 0}
            >
              {topics.length === 0 ? (
                <option value="">Source review in progress</option>
              ) : (
                topics.map((topic) => (
                  <option key={topic.topicId} value={topic.topicId}>
                    {topic.section} · {topic.title}
                  </option>
                ))
              )}
            </select>
          </label>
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

      <div className="workspace-center">
        <div className="lesson-main">
          <header className="lesson-heading">
            <div>
              <p className="lesson-kicker">CLASS 10 SCIENCE · {activeChapter?.chapterId}</p>
              <h1>{activeTopic?.title || activeChapter?.title}</h1>
            </div>
            <span className="lesson-source">
              {activeTopic
                ? `NCERT p. ${activeTopic.ncertPages.join(', ')}`
                : `NCERT starts p. ${activeChapter?.printedPageStart}`}
            </span>
          </header>

          <div className="lesson-body">
            <section className="lesson-notes" aria-label="NCERT lesson notes">
              {activeTopic ? (
                <>
                  {activeTopic.concepts.map((concept) => (
                    <p key={concept}>{concept}</p>
                  ))}
                  {activeTopic.formulas.map((formula) => (
                    <div className="lesson-formula" key={formula.expression}>
                      <strong>{formula.expression}</strong>
                      <span>
                        {Object.entries(formula.symbols)
                          .map(([symbol, meaning]) => `${symbol}: ${meaning}`)
                          .join(' · ')}
                      </span>
                    </div>
                  ))}
                  <details className="lesson-source-details">
                    <summary>NCERT activities and references</summary>
                    <p>{activeTopic.activities.join(', ') || 'No activity listed for this section.'}</p>
                    <p>{activeTopic.diagrams.join(', ') || 'No diagram reference listed for this section.'}</p>
                  </details>
                </>
              ) : (
                <div className="curriculum-pending">
                  <strong>Chapter index verified</strong>
                  <p>
                    Detailed topics and page-level content are still being checked
                    against the supplied textbook. No lesson content is generated
                    until those references are verified.
                  </p>
                </div>
              )}
            </section>

            {canvasOpen && activeTopic?.topicId === 'reflection-of-light' ? (
              <ReflectionGame />
            ) : null}
            {canvasOpen && REFRACTION_TOPICS.has(activeTopic?.topicId) ? (
              <RefractionExplorer />
            ) : null}
            {canvasOpen && GEOMETRIC_OPTICS_TOPICS.has(activeTopic?.topicId) && !REFRACTION_TOPICS.has(activeTopic?.topicId) ? (
              <GeometricOpticsSimulation />
            ) : canvasOpen && !GEOMETRIC_OPTICS_TOPICS.has(activeTopic?.topicId) && activeTopic?.topicId !== 'reflection-of-light' ? (
              <div className="visual-pending">
                <span>VISUAL</span>
                <p>
                  {activeTopic
                    ? 'A source-matched interactive visual is not available for this topic yet.'
                    : 'Visuals will appear when chapter content is verified.'}
                </p>
              </div>
            ) : null}
          </div>

          {studyCards.length > 0 && (
            <div className="study-stream lesson-conversation">
              <div className="study-stream-header">
                <span>Study conversation · Class {classLevel} {subject}</span>
                <button type="button" className="reset-session-btn" onClick={onResetSession}>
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
                    {item.equation && <div className="study-equation">{item.equation}</div>}
                    {item.sources?.length > 0 && (
                      <p className="study-source-list">
                        Source: {item.sources.map((source) =>
                          `Chapter ${source.chapter}, p. ${source.page}${source.section ? ` (${source.section})` : ''}`,
                        ).join('; ')}
                      </p>
                    )}
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="input-dock">
        {requestStatus === 'loading' && (
          <p className="request-status" role="status">Asking the configured teacher service…</p>
        )}
        {requestError && (
          <p className="request-error" role="alert">{requestError}</p>
        )}
        {voiceError && <p className="request-error" role="alert">{voiceError}</p>}
        <div className="quick-chips">
          {getQuickChips(subject).map((chip) => (
            <button
              key={chip}
              type="button"
              className="quick-chip"
              disabled={requestStatus === 'loading'}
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
            placeholder="Ask about the selected NCERT topic..."
            value={inputValue}
            disabled={requestStatus === 'loading'}
            onChange={(e) => setInputValue(e.target.value)}
          />

          <button
            type="button"
            className={`composer-icon-btn ${listening ? 'listening' : ''}`}
            onClick={toggleVoiceInput}
            disabled={requestStatus === 'loading'}
            title={listening ? 'Stop microphone' : 'Voice input'}
            aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            aria-pressed={listening}
          >
            <Mic size={16} />
          </button>

          <button
            type="submit"
            className={`send-btn ${inputValue.trim() ? 'ready' : ''}`}
            aria-label="Send message"
            title="Send"
            disabled={!inputValue.trim() || requestStatus === 'loading'}
          >
            <ArrowUp size={16} />
          </button>
        </form>
      </div>
    </section>
  );
}
