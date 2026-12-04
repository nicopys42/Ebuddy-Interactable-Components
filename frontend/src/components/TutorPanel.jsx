import React from 'react';
import { ChevronRight, ChevronLeft, MessageSquare } from 'lucide-react';
import AvatarPlaceholder from './AvatarPlaceholder.jsx';

export default function TutorPanel({
  collapsed,
  onToggleCollapse,
  showHistory,
  onToggleHistory,
  transcript,
  isSpeaking,
}) {
  if (collapsed) {
    return (
      <aside className="tutor-panel collapsed" aria-label="Tutor panel collapsed">
        <button
          type="button"
          className="collapse-btn"
          onClick={onToggleCollapse}
          title="Expand tutor panel"
          aria-label="Expand tutor panel"
        >
          <ChevronLeft size={16} />
        </button>
      </aside>
    );
  }

  const latestTutorMessage =
    [...transcript].reverse().find((item) => item.role === 'Leela')?.text || '';

  return (
    <aside className="tutor-panel" aria-label="AI Tutor Panel">
      <div className="tutor-panel-header">
        <button
          type="button"
          className="collapse-btn"
          onClick={onToggleCollapse}
          title="Collapse tutor panel"
          aria-label="Collapse tutor panel"
        >
          <ChevronRight size={15} />
        </button>

        <button
          type="button"
          className="transcript-btn"
          onClick={onToggleHistory}
        >
          <MessageSquare size={13} color="#4b5563" />
          <span>{showHistory ? 'Hide Transcript History' : 'Show Transcript History'}</span>
          <span className="transcript-badge">{transcript.length}</span>
        </button>
      </div>

      <AvatarPlaceholder isSpeaking={isSpeaking} />

      <div className="tutor-message-box">
        {showHistory ? (
          transcript.map((entry, idx) => (
            <div key={idx} className="transcript-item">
              <div className="transcript-role">{entry.role}</div>
              <p className="tutor-message-text">{entry.text}</p>
            </div>
          ))
        ) : (
          <p className="tutor-message-text">{latestTutorMessage}</p>
        )}
      </div>
    </aside>
  );
}
