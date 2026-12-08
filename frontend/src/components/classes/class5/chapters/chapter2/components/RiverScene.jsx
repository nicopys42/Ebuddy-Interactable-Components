import React, { useState } from "react";
import "./RiverScene.css";

const discoveries = {
  origin: {
    title: "My journey begins here! ⛰️",
    text: "The Godavari begins at Trimbakeshwar in the Western Ghats of Maharashtra.",
  },
  tributaries: {
    title: "Little streams join me! 💧",
    text: "Rainwater and smaller streams join the Godavari. These joining streams are called tributaries.",
  },
  river: {
    title: "Look how I grow! 🌊",
    text: "As more water joins, the river becomes wider and stronger.",
  },
  sea: {
    title: "My journey reaches the sea! 🐚",
    text: "The Godavari travels 1,465 km before joining the Bay of Bengal.",
  },
};

export default function RiverScene() {
  const [active, setActive] = useState("origin");
  const [showDiscovery, setShowDiscovery] = useState(false);

  function explore(place) {
    setActive(place);
    setShowDiscovery(true);
  }

  return (
    <section className="river-scene-section" data-wally-section="introduction">
      <div className="river-scene-heading">
        <span>WALLY'S RIVER ADVENTURE</span>
        <h2>Let's follow the Godavari! 🌿</h2>
        <p>Explore the landscape. Click the glowing spots to discover more.</p>
      </div>

      <div className="river-scene">
        <svg
          className="river-landscape"
          viewBox="0 0 1000 500"
          role="img"
          aria-label="Illustrated river flowing from green mountains towards the sea"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="riverSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b9e9f5" />
              <stop offset="100%" stopColor="#fdf1d6" />
            </linearGradient>

            <linearGradient id="riverWater" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#8BE4E8" />
              <stop offset="30%" stopColor="#55C9D8" />
              <stop offset="65%" stopColor="#32AFC8" />
              <stop offset="100%" stopColor="#2189AC" />
            </linearGradient>

            <linearGradient id="waterfallGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D9FFFF" />
              <stop offset="45%" stopColor="#8DEAF0" />
              <stop offset="100%" stopColor="#43BBD5" />
            </linearGradient>

            <linearGradient id="riverEdgeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B9F5EF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#B9F5EF" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="riverHill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a8d89c" />
              <stop offset="100%" stopColor="#5eaa78" />
            </linearGradient>
          </defs>

          {/* Sky and sun */}
          <rect width="1000" height="500" fill="url(#riverSky)" />
          <circle cx="850" cy="85" r="43" fill="#ffe49a" />
          <circle cx="850" cy="85" r="57" fill="#ffe49a" opacity=".2" />

          {/* Clouds */}
          <g className="river-cloud">
            <ellipse cx="180" cy="90" rx="52" ry="19" fill="#fff" />
            <circle cx="155" cy="78" r="24" fill="#fff" />
            <circle cx="190" cy="70" r="29" fill="#fff" />
          </g>
          <g className="river-cloud river-cloud-two">
            <ellipse cx="650" cy="125" rx="47" ry="17" fill="#fff" />
            <circle cx="630" cy="111" r="22" fill="#fff" />
            <circle cx="662" cy="108" r="25" fill="#fff" />
          </g>

          {/* Distant mountains */}
          <path
            d="M0 245 L115 100 L205 215 L310 75 L420 225 L530 115 L650 235 L760 125 L890 235 L1000 150 L1000 500 L0 500Z"
            fill="#91b9a9"
          />
          <path
            d="M115 100 L88 135 L115 125 L137 145 L160 135 L205 215Z"
            fill="#fff5e5"
          />
          <path
            d="M310 75 L274 130 L310 112 L342 139 L367 120 L420 225Z"
            fill="#fff5e5"
          />
          <path
            d="M530 115 L495 155 L530 143 L555 163 L580 150 L650 235Z"
            fill="#fff5e5"
          />

          {/* Green hills */}
          <path
            d="M0 270 Q150 205 300 270 T610 265 T1000 250 L1000 500 L0 500Z"
            fill="url(#riverHill)"
          />
          <path
            d="M0 320 Q180 250 360 315 T720 300 T1000 310 L1000 500 L0 500Z"
            fill="#83c68c"
          />

          {/* Waterfall — falling continuously */}
          <g className="river-waterfall">
            {/* Waterfall shadow */}
            <path
              d="M300 175 Q325 205 310 250 L355 290 Q370 315 350 340"
              fill="none"
              stroke="#3A9DB5"
              strokeWidth="42"
              strokeLinecap="round"
              opacity="0.35"
            />

            {/* Main falling water */}
            <path
              className="river-waterfall-body"
              d="M300 175 Q325 205 310 250 L355 290 Q370 315 350 340"
              fill="none"
              stroke="url(#waterfallGradient)"
              strokeWidth="30"
              strokeLinecap="round"
            />

            {/* Falling water highlights */}
            <path
              className="waterfall-stream waterfall-stream-one"
              d="M297 185 Q320 215 305 250 L348 290 Q365 315 344 338"
              fill="none"
              stroke="#F1FFFF"
              strokeWidth="5"
              strokeLinecap="round"
            />

            <path
              className="waterfall-stream waterfall-stream-two"
              d="M309 190 Q333 220 319 250 L362 292 Q378 316 358 337"
              fill="none"
              stroke="#D9FFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Waterfall splash */}
            <g className="waterfall-splash">
              <circle cx="344" cy="340" r="10" fill="#D9FFFF" />
              <circle cx="326" cy="345" r="5" fill="#FFFFFF" />
              <circle cx="365" cy="345" r="6" fill="#FFFFFF" />
              <circle cx="337" cy="328" r="4" fill="#FFFFFF" />
              <circle cx="355" cy="326" r="3" fill="#FFFFFF" />
            </g>

            {/* Splash droplets */}
            <g className="waterfall-droplets">
              <circle cx="321" cy="330" r="4" fill="#E8FFFF" />
              <circle cx="371" cy="326" r="4" fill="#E8FFFF" />
              <circle cx="350" cy="316" r="3" fill="#FFFFFF" />
            </g>
          </g>

          {/* Main river base */}
          <path
            className="river-water-body"
            d="M350 335 C430 320 430 385 510 370 S625 330 650 390 S790 430 850 390 S930 380 1000 420 L1000 500 L0 500 L0 455 C150 430 210 465 300 420 S280 355 350 335Z"
            fill="url(#riverWater)"
          />

          {/* Deeper current near riverbank */}
          <path
            d="M0 455 C150 430 210 465 300 420 S280 355 350 335"
            fill="none"
            stroke="#278FAF"
            strokeWidth="8"
            opacity="0.35"
          />

          {/* Broad soft water reflections */}
          <path
            className="river-reflection"
            d="M80 470 Q170 445 260 470 T440 460"
            fill="none"
            stroke="#C5F8F2"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.25"
          />

          <path
            className="river-reflection river-reflection-two"
            d="M590 405 Q700 430 790 410 T970 435"
            fill="none"
            stroke="#E0FFFF"
            strokeWidth="9"
            strokeLinecap="round"
            opacity="0.25"
          />

          {/* Continuous moving water currents */}
          <path
            className="river-current river-current-one"
            d="M350 335 C430 320 430 385 510 370 S625 330 650 390 S790 430 850 390 S930 380 1000 420"
            fill="none"
            stroke="#D8FFFF"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="25 24"
          />

          <path
            className="river-current river-current-two"
            d="M60 465 Q160 440 260 465 T470 450 T690 465 T920 455"
            fill="none"
            stroke="#B5F4EE"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="14 25"
          />

          <path
            className="river-current river-current-three"
            d="M420 390 Q485 405 545 390 T670 415 T800 425"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="8 22"
          />

          {/* Trees */}
          <g className="river-tree">
            <rect
              x="120"
              y="260"
              width="12"
              height="65"
              rx="5"
              fill="#9b6745"
            />
            <circle cx="125" cy="250" r="35" fill="#4e9b69" />
            <circle cx="100" cy="265" r="23" fill="#71b879" />
            <circle cx="150" cy="270" r="25" fill="#68ae73" />
          </g>
          <g className="river-tree river-tree-two">
            <rect
              x="790"
              y="250"
              width="13"
              height="70"
              rx="5"
              fill="#9b6745"
            />
            <circle cx="795" cy="240" r="36" fill="#4e9b69" />
            <circle cx="770" cy="260" r="23" fill="#71b879" />
            <circle cx="820" cy="260" r="25" fill="#68ae73" />
          </g>

          {/* Fish */}
          <g className="river-fish">
            <ellipse cx="570" cy="435" rx="18" ry="9" fill="#ffb66d" />
            <path d="M554 435 L540 425 L540 445Z" fill="#f18e5d" />
            <circle cx="580" cy="433" r="2.5" fill="#31566a" />
          </g>
          <g className="river-fish river-fish-two">
            <ellipse cx="750" cy="470" rx="14" ry="7" fill="#f6d37a" />
            <path d="M738 470 L727 462 L727 478Z" fill="#e9a95e" />
            <circle cx="758" cy="468" r="2" fill="#31566a" />
          </g>

          {/* Lily pads */}
          <g className="river-lily">
            <ellipse cx="190" cy="475" rx="29" ry="10" fill="#65b982" />
            <path d="M190 475 L210 465" stroke="#3f9568" strokeWidth="3" />
            <circle cx="190" cy="458" r="9" fill="#f28eaa" />
          </g>
          <g className="river-lily river-lily-two">
            <ellipse cx="900" cy="470" rx="27" ry="9" fill="#65b982" />
            <circle cx="900" cy="454" r="8" fill="#f28eaa" />
          </g>
        </svg>

        {/* Interactive discovery points */}
        <button
          className={`river-hotspot river-hotspot-origin ${active === "origin" ? "active" : ""}`}
          onClick={() => explore("origin")}
          aria-label="Explore the river's origin"
        >
          <span>⛰️</span>
          <small>Origin</small>
        </button>

        <button
          className={`river-hotspot river-hotspot-tributaries ${active === "tributaries" ? "active" : ""}`}
          onClick={() => explore("tributaries")}
          aria-label="Explore tributaries"
        >
          <span>💧</span>
          <small>Streams</small>
        </button>

        <button
          className={`river-hotspot river-hotspot-river ${active === "river" ? "active" : ""}`}
          onClick={() => explore("river")}
          aria-label="Explore the growing river"
        >
          <span>🌊</span>
          <small>River</small>
        </button>

        <button
          className={`river-hotspot river-hotspot-sea ${active === "sea" ? "active" : ""}`}
          onClick={() => explore("sea")}
          aria-label="Explore the river's destination"
        >
          <span>🐚</span>
          <small>Bay of Bengal</small>
        </button>
      </div>

      {showDiscovery && (
        <div className="river-discovery-panel" aria-live="polite">
          <div className="river-discovery-icon">💦</div>
          <div>
            <span>WALLY'S DISCOVERY</span>
            <h3>{discoveries[active].title}</h3>
            <p>{discoveries[active].text}</p>
          </div>
          <button
            onClick={() => setShowDiscovery(false)}
            aria-label="Close discovery"
          >
            ×
          </button>
        </div>
      )}

      <div className="river-scene-hint">
        ✨ Tap each glowing spot to explore the river's journey!
      </div>
    </section>
  );
}
