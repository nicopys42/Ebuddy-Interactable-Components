import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ChevronDown, Sparkles, MoreVertical, Check, PanelLeft, Waves } from 'lucide-react';

function PillDropdown({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div className="meta-pill-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="meta-pill"
        disabled={options.length === 1}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="meta-pill-label">{label}</span>
        <span className="meta-pill-value">{value}</span>
        <ChevronDown size={13} color="#6b7280" />
      </button>

      {open && (
        <div className="dropdown-menu" role="menu">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              className={`dropdown-item ${option === value ? 'selected' : ''}`}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              <span>{option}</span>
              {option === value && <Check size={13} color="#10b981" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TopBar({
  classLevel,
  onChangeClass,
  edition,
  onChangeEdition,
  subject,
  onChangeSubject,
  serviceConfigured,
  onResetSession,
  chapters = [],
  activeChapter,
  topics = [],
  activeTopic,
  onSelectChapter,
  onSelectTopic,
  bookTitle,
  books = [],
  onSelectBook,
  completedTopics = 0,
  totalTopics = 0,
  xp = 0,
  onToggleChapterNavigation,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-plain-btn chapter-nav-trigger" onClick={onToggleChapterNavigation} aria-label="Toggle chapter navigation" title="Chapter navigation"><PanelLeft size={16} /></button>
        <button
          type="button"
          className="icon-plain-btn"
          onClick={onResetSession}
          title="Back to welcome screen"
          aria-label="Back"
        >
          <ArrowLeft size={16} />
        </button>

        <span className="brand-divider" />
        <span className="studio-brand-mark"><Waves size={17} /></span>
        <span className="brand-title">EBUDDY AI TUTOR</span>
        <span className="studio-mode-tag">PHYSICS STUDIO</span>

        <PillDropdown
          label="CLASS"
          value={classLevel}
          options={['10']}
          onChange={onChangeClass}
        />

        <PillDropdown
          label="EDITION"
          value={edition}
          options={['NCERT Reprint 2026-27']}
          onChange={onChangeEdition}
        />

        <PillDropdown
          label="SUBJECT"
          value={subject}
          options={['Science']}
          onChange={onChangeSubject}
        />

        {bookTitle && books.length > 0 && <PillDropdown label="BOOK" value={bookTitle} options={books} onChange={onSelectBook} />}
        <label className="topbar-select"><span>CHAPTER</span><select value={activeChapter?.chapterId || ''} onChange={(event) => onSelectChapter?.(event.target.value)} aria-label="Select chapter">
          {chapters.map((chapter) => <option key={chapter.chapterId} value={chapter.chapterId}>{chapter.chapterId.replace('chapter-', '')} · {chapter.title}</option>)}
        </select></label>
        <label className="topbar-select topbar-topic-select"><span>TOPIC</span><select value={activeTopic?.topicId || ''} onChange={(event) => onSelectTopic?.(event.target.value)} disabled={!topics.length} aria-label="Select topic">
          {topics.map((topic) => <option key={topic.topicId} value={topic.topicId}>{topic.title}</option>)}
        </select></label>
      </div>

      <div className="topbar-right">
        <div className="studio-progress-pill" title="Completed curriculum topics"><span>PROGRESS</span><strong>{completedTopics}/{totalTopics}</strong></div>
        <div className="studio-xp-pill" title="XP earned from recorded learning activity"><span>✦</span><strong>{xp} XP</strong></div>
        <div className="model-pill" title="Active AI Model">
          <Sparkles size={13} color="#4b5563" />
          <span>NCERT TEACHER</span>
        </div>

        <div className="status-pill" title="Oden endpoint configuration">
          <span className={`status-dot ${serviceConfigured ? 'connected' : ''}`} />
          <span>{serviceConfigured ? 'ODEN URL SET' : 'ODEN NOT CONFIGURED'}</span>
        </div>

        <div className="user-chip">
          <div className="user-avatar-circle" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="100%" height="100%">
              <rect width="32" height="32" fill="#d9f0c7" />
              <circle cx="16" cy="12" r="5" fill="#9a6b42" />
              <path d="M7 29c1-6 4.5-9 9-9s8 3 9 9z" fill="#6b8e23" />
            </svg>
          </div>
          <span className="user-name">Nicholas Kh</span>
          <button
            type="button"
            className="icon-plain-btn"
            aria-label="User menu"
            title="Profile options"
          >
            <MoreVertical size={15} />
          </button>
        </div>
      </div>
    </header>
  );
}
