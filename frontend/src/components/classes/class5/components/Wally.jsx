import React from "react";
import "./Wally.css";

export default function Wally({
  x = 50,
  y = 45,
  moving = false,
  dragging = false,
  pouring = false,
  facing = "right",
  mood = "happy",
  label = "Wally",
  interactive = false,
  onPointerDown,
  onClick,
}) {
  return (
    <div
      className={`wally-mover
    ${moving ? "moving" : ""}
    ${dragging ? "dragging" : ""}
    ${pouring ? "pouring" : ""}
    facing-${facing}`}
      style={{
        position: "absolute",
        left: `${x}%`,
        bottom: `${y}%`,
        transform: "translateX(-50%)",
      }}
    >
      {pouring && (
        <div className="wally-splash-stream" aria-hidden="true">
          <span className="wally-drop d1">💧</span>
          <span className="wally-drop d2">💧</span>
          <span className="wally-drop d3">✨</span>
        </div>
      )}

      <button
        type="button"
        className={`wally-btn mood-${mood}`}
        onClick={onClick}
        disabled={!interactive && !onClick}
        aria-label="Wally, the water buddy"
        title="Wally the Water Buddy"
      >
        <svg viewBox="0 0 180 190" className="wally-svg" aria-hidden="true">
          <defs>
            <linearGradient id="wiWallyGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="55%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>

            <linearGradient id="wiWallyShine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Shadow */}
          <ellipse
            cx="90"
            cy="184"
            rx="40"
            ry="7"
            fill="rgba(2, 132, 199, 0.18)"
          />

          {/* Arms */}
          <path
            className="wally-arm-left"
            d="M 48 106 Q 18 102 16 78"
            fill="none"
            stroke="#0284c7"
            strokeWidth="11"
            strokeLinecap="round"
          />

          <path
            className="wally-arm-right"
            d="M 132 106 Q 160 100 163 72"
            fill="none"
            stroke="#0284c7"
            strokeWidth="11"
            strokeLinecap="round"
          />

          {/* Original water-drop body */}
          <path
            d="M 90 10 C 72 40 30 82 30 118 C 30 156 56 178 90 178 C 124 178 150 156 150 118 C 150 82 108 40 90 10 Z"
            fill="url(#wiWallyGrad)"
            stroke="#0369a1"
            strokeWidth="3"
          />

          {/* Shine */}
          <ellipse
            cx="58"
            cy="90"
            rx="10"
            ry="22"
            transform="rotate(28 58 90)"
            fill="url(#wiWallyShine)"
          />

          {/* Eyes */}
          <ellipse
            className="wally-eye"
            cx="72"
            cy="112"
            rx="6.5"
            ry="9"
            fill="#0f172a"
          />

          <ellipse
            className="wally-eye"
            cx="108"
            cy="112"
            rx="6.5"
            ry="9"
            fill="#0f172a"
          />

          <circle cx="74" cy="108" r="2.3" fill="#ffffff" />
          <circle cx="110" cy="108" r="2.3" fill="#ffffff" />

          {/* Cheeks */}
          <ellipse
            cx="54"
            cy="129"
            rx="9"
            ry="5"
            fill="#fda4af"
            opacity="0.85"
          />

          <ellipse
            cx="126"
            cy="129"
            rx="9"
            ry="5"
            fill="#fda4af"
            opacity="0.85"
          />

          {/* Expressions */}
          {mood === "excited" ? (
            <path
              d="M 74 128 Q 90 150 106 128 Z"
              fill="#be123c"
              stroke="#0f172a"
              strokeWidth="2.5"
            />
          ) : (
            <path
              d="M 76 131 Q 90 145 104 131"
              fill="none"
              stroke="#0f172a"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}
        </svg>

        <span className="wally-tag">
          {dragging ? "Drop on a friend!" : label}
        </span>
      </button>
    </div>
  );
}
