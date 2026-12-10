import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Captions,
  ChevronRight,
  ChevronLeft,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Lightbulb,
  MessageCircle,
  Target,
} from 'lucide-react';
import AvatarViewer from './avatar/AvatarViewer.jsx';
import { getAvailableVoices, pauseOrResumeSpeech, speakText } from '../services/speechService.js';

function renderSynchronizedText(text, range, enabled) {
  if (!enabled || !range || range.start < 0 || range.end <= range.start) return text;
  return (
    <>
      {text.slice(0, range.start)}
      <mark className="spoken-word">{text.slice(range.start, range.end)}</mark>
      {text.slice(range.end)}
    </>
  );
}

export default function TutorPanel({
  collapsed,
  onToggleCollapse,
  showHistory,
  onToggleHistory,
  transcript,
  speechRevision,
  avatarCommand,
  activeTopic,
  onSendPrompt,
  requestStatus,
}) {
  const [voices, setVoices] = useState([]);
  const [voiceURI, setVoiceURI] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [highlightRange, setHighlightRange] = useState(null);
  const [speechError, setSpeechError] = useState('');
  const utteranceRef = useRef(null);

  const latestTutorMessage =
    [...transcript].reverse().find((item) => item.role === 'Leela')?.text || '';

  function playLatestMessage() {
    if (!latestTutorMessage) return;
    setSpeechError('');
    setHighlightRange(null);
    try {
      utteranceRef.current = speakText(latestTutorMessage, {
        voiceURI,
        muted: isMuted,
        onStart: () => {
          setIsSpeaking(true);
          setIsPaused(false);
        },
        onBoundary: ({ charIndex, charLength }) => {
          if (!Number.isInteger(charIndex) || charIndex < 0) return;
          const nextBoundary = latestTutorMessage.indexOf(' ', charIndex);
          const end = Number.isInteger(charLength) && charLength > 0
            ? charIndex + charLength
            : nextBoundary === -1 ? latestTutorMessage.length : nextBoundary;
          setHighlightRange({ start: charIndex, end });
        },
        onEnd: () => {
          setIsSpeaking(false);
          setIsPaused(false);
          setHighlightRange(null);
        },
        onError: (message) => {
          setIsSpeaking(false);
          setSpeechError(String(message));
        },
      });
    } catch (error) {
      setSpeechError(error instanceof Error ? error.message : 'Speech playback failed.');
    }
  }

  useEffect(() => {
    function updateVoices() {
      setVoices(getAvailableVoices());
    }
    updateVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', updateVoices);
    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', updateVoices);
  }, []);

  useEffect(() => {
    if (speechRevision > 0) playLatestMessage();
  }, [speechRevision]);

  function togglePause() {
    const resumed = pauseOrResumeSpeech();
    setIsPaused(!resumed);
  }

  function toggleMute() {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (utteranceRef.current) utteranceRef.current.volume = nextMuted ? 0 : 1;
  }

  function sendTeachingPrompt(intent) {
    if (!activeTopic || requestStatus === 'loading') return;
    const prompts = {
      teach: `Teach me ${activeTopic.title} in three short Class 10 steps. Explain the important idea and formula, if any.`,
      diagram: `Explain the diagram and main visual idea for ${activeTopic.title}.`,
      example: `Give me a real-life example of ${activeTopic.title}.`,
      check: `Ask me one quick question about ${activeTopic.title}. Wait for my answer before revealing the solution.`,
      formula: `Show and explain the important formula for ${activeTopic.title}.`,
      hint: `Give me one small hint for ${activeTopic.title}. Do not reveal the full answer yet.`,
      mistake: `Look at my last prediction in ${activeTopic.title}. Explain what I misunderstood and give me a hint to correct it.`,
    };
    onSendPrompt?.(prompts[intent]);
  }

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

      <AvatarViewer animation={avatarCommand?.animation} speaking={isSpeaking} />

      <section className="teacher-learning-actions" aria-label="Teacher actions">
        <div className="teacher-current-topic"><span>TEACHING NOW</span><strong>{activeTopic?.title || 'Choose a curriculum topic'}</strong></div>
        <button type="button" className="teacher-start-button" onClick={() => sendTeachingPrompt('teach')} disabled={!activeTopic || requestStatus === 'loading'}><Sparkles size={15} /> Start teaching</button>
        <div className="teacher-quick-actions">
          <button type="button" onClick={() => sendTeachingPrompt('diagram')} disabled={!activeTopic || requestStatus === 'loading'}><Lightbulb size={14} /> Explain diagram</button>
          <button type="button" onClick={() => sendTeachingPrompt('formula')} disabled={!activeTopic || requestStatus === 'loading'}><BookOpen size={14} /> Show formula</button>
          <button type="button" onClick={() => sendTeachingPrompt('example')} disabled={!activeTopic || requestStatus === 'loading'}><BookOpen size={14} /> Real example</button>
          <button type="button" onClick={() => sendTeachingPrompt('check')} disabled={!activeTopic || requestStatus === 'loading'}><Target size={14} /> Quick question</button>
          <button type="button" onClick={() => sendTeachingPrompt('hint')} disabled={!activeTopic || requestStatus === 'loading'}><Lightbulb size={14} /> Give a hint</button>
          <button type="button" onClick={() => sendTeachingPrompt('mistake')} disabled={!activeTopic || requestStatus === 'loading'}><MessageCircle size={14} /> Explain mistake</button>
        </div>
      </section>

      <div className="speech-toolbar" aria-label="Teacher speech controls">
        <button
          type="button"
          className="speech-control"
          onClick={playLatestMessage}
          disabled={!latestTutorMessage || speechRevision === 0}
          title="Replay explanation"
          aria-label="Replay explanation"
        >
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          className="speech-control"
          onClick={togglePause}
          disabled={!isSpeaking}
          title={isPaused ? 'Resume explanation' : 'Pause explanation'}
          aria-label={isPaused ? 'Resume explanation' : 'Pause explanation'}
        >
          {isPaused ? <Play size={15} /> : <Pause size={15} />}
        </button>
        <button
          type="button"
          className="speech-control"
          onClick={toggleMute}
          title={isMuted ? 'Unmute teacher' : 'Mute teacher'}
          aria-label={isMuted ? 'Unmute teacher' : 'Mute teacher'}
        >
          {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
        <label className="speech-voice-select" title="Teacher voice">
          <span>VOICE</span>
          <select value={voiceURI} onChange={(event) => setVoiceURI(event.target.value)}>
            <option value="">Default · en-IN</option>
            {voices.map((voice) => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name} · {voice.lang}
              </option>
            ))}
          </select>
        </label>
        <label className="subtitle-toggle" title="Show or hide spoken text">
          <input
            type="checkbox"
            checked={subtitlesEnabled}
            onChange={(event) => setSubtitlesEnabled(event.target.checked)}
          />
          <Captions size={15} />
        </label>
      </div>
      {speechError && <p className="speech-error" role="status">{speechError}</p>}

      <div className="tutor-message-box">
        {showHistory ? (
          transcript.map((entry, idx) => (
            <div key={idx} className="transcript-item">
              <div className="transcript-role">{entry.role}</div>
              <p className="tutor-message-text">{entry.text}</p>
            </div>
          ))
        ) : (
          <p className="tutor-message-text" aria-live="polite">
            {subtitlesEnabled
              ? renderSynchronizedText(latestTutorMessage, highlightRange, true)
              : 'Subtitles are off.'}
          </p>
        )}
      </div>
    </aside>
  );
}
