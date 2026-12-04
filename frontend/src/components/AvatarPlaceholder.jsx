import React from 'react';

export default function AvatarPlaceholder({ isSpeaking = false }) {
  return (
    <div className="avatar-frame" aria-label="Tutor avatar placeholder">
      <svg
        className="avatar-svg"
        viewBox="0 0 300 310"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Simple geometric tutor avatar"
      >
        <defs>
          <linearGradient id="wallGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#eef2f6" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
        </defs>

        {/* Simple classroom wall & board shapes */}
        <rect width="300" height="310" fill="url(#wallGrad)" />
        <rect
          x="16"
          y="22"
          width="110"
          height="145"
          rx="10"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
        <rect x="30" y="42" width="54" height="7" rx="3.5" fill="#cbd5e1" />
        <rect x="30" y="58" width="72" height="7" rx="3.5" fill="#dbeafe" />
        <rect x="30" y="74" width="44" height="7" rx="3.5" fill="#cbd5e1" />
        <circle cx="44" cy="112" r="14" fill="#e0f2fe" />
        <rect x="66" y="103" width="38" height="6" rx="3" fill="#cbd5e1" />
        <rect x="66" y="116" width="28" height="6" rx="3" fill="#e2e8f0" />

        {/* Hair back bun & silhouette */}
        <circle cx="158" cy="70" r="24" fill="#1e293b" />
        <circle cx="158" cy="122" r="52" fill="#1e293b" />

        {/* Shoulders / torso basic shape */}
        <rect x="74" y="208" width="168" height="120" rx="58" fill="#f5f3e7" stroke="#d6d3c4" strokeWidth="2" />
        {/* Simple shawl-inspired collar rectangles */}
        <rect x="108" y="210" width="24" height="100" rx="12" fill="#e7e4d3" />
        <rect x="184" y="210" width="24" height="100" rx="12" fill="#e7e4d3" />

        {/* Neck */}
        <rect x="142" y="168" width="32" height="46" rx="14" fill="#eab696" />

        {/* Head circle */}
        <circle cx="158" cy="126" r="44" fill="#f3c6a5" />

        {/* Simple geometric hair bangs */}
        <path
          d="M114 122 C116 88, 142 78, 158 78 C178 78, 200 90, 202 122 C188 106, 174 102, 158 105 C140 102, 126 108, 114 122 Z"
          fill="#1e293b"
        />

        {/* Eyes (circles) */}
        <circle cx="141" cy="126" r="4.5" fill="#1f2937" />
        <circle cx="175" cy="126" r="4.5" fill="#1f2937" />

        {/* Subtle cheeks (circles) */}
        <circle cx="131" cy="138" r="6" fill="#f4978e" opacity="0.35" />
        <circle cx="185" cy="138" r="6" fill="#f4978e" opacity="0.35" />

        {/* Mouth (basic arc / ellipse when speaking) */}
        {isSpeaking ? (
          <ellipse cx="158" cy="148" rx="9" ry="6" fill="#b45353" />
        ) : (
          <path
            d="M146 146 Q158 156 170 146"
            fill="none"
            stroke="#9f4a4a"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        )}

        {/* Small live indicator badge in bottom-right */}
        {isSpeaking && (
          <g transform="translate(248, 266)">
            <circle cx="18" cy="18" r="16" fill="#ffffff" stroke="#93c5fd" strokeWidth="2" />
            <rect x="11" y="13" width="3" height="10" rx="1.5" fill="#3b82f6" />
            <rect x="16.5" y="10" width="3" height="16" rx="1.5" fill="#3b82f6" />
            <rect x="22" y="14" width="3" height="8" rx="1.5" fill="#3b82f6" />
          </g>
        )}
      </svg>
    </div>
  );
}
