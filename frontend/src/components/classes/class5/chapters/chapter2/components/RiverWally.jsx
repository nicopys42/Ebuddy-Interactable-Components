
import React, { useEffect, useState } from "react";
import Wally from "../../../components/Wally.jsx";
import "./RiverWally.css";

export default function RiverWally({ message }) {
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    let stopTimer;

    const handleScroll = () => {
      setMoving(true);
      clearTimeout(stopTimer);

      stopTimer = setTimeout(() => {
        setMoving(false);
      }, 180);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(stopTimer);
    };
  }, []);

  return (
    <div className="river-wally-follow">
      <div className="river-wally-character">
        <Wally
          moving={moving}
          mood={moving ? "excited" : message?.mood || "happy"}
          label="Wally"
          interactive
        />
      </div>

      <div
        className="river-wally-bubble"
        key={message?.id || "default"}
      >
        {message?.message || "I'm right here, explorer! 🌊"}
      </div>
    </div>
  );
}
