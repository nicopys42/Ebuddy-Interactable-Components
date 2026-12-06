import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  ChevronDown,
  Sparkles,
  MoreVertical,
  Check,
} from "lucide-react";

function PillDropdown({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div className="meta-pill-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="meta-pill"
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
              className={`dropdown-item ${option === value ? "selected" : ""}`}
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
  connected,
  onToggleConnection,
  onResetSession,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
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
        <span className="brand-title">EBUDDY AI TUTOR</span>

        <PillDropdown
          label="CLASS"
          value={classLevel}
          options={["5", "8", "9", "10", "11", "12"]}
          onChange={onChangeClass}
        />

        <PillDropdown
          label="EDITION"
          value={edition}
          options={["Current (2024)", "Revised (2025)", "Archive (2022)"]}
          onChange={onChangeEdition}
        />

        <PillDropdown
          label="SUBJECT"
          value={subject}
          options={["Science", "Maths", "Social Studies", "English"]}
          onChange={onChangeSubject}
        />
      </div>

      <div className="topbar-right">
        <div className="model-pill" title="Active AI Model">
          <Sparkles size={13} color="#4b5563" />
          <span>Qwen3.5</span>
        </div>

        <button
          type="button"
          className="status-pill"
          onClick={onToggleConnection}
          title="Click to toggle voice connection status"
        >
          <span className={`status-dot ${connected ? "connected" : ""}`} />
          <span>{connected ? "CONNECTED" : "DISCONNECTED"}</span>
        </button>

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
