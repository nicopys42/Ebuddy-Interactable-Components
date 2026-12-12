import React, { Suspense, useEffect, useRef, useState } from 'react';
import { ClipboardCheck, Maximize2, Minus, Pause, Play, Plus, RotateCcw, Ruler, X } from 'lucide-react';
import { getSimulationForTopic, SIMULATIONS } from './SimulationRegistry.js';
import SimulationMetadata from './SimulationMetadata.jsx';

export default function SimulationWorkspace({
  activeTopic,
  activeTab,
  progress,
  totalXp,
  onCompleteMirrorStage,
  onExperimentStateChange,
  onMirrorChallengeResult,
  onSimulationActivity,
}) {
  const hostRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showMeasurements, setShowMeasurements] = useState(true);
  const [resetVersion, setResetVersion] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const activityStartedAtRef = useRef(Date.now());
  const simulation = getSimulationForTopic(activeTopic?.topicId);
  const Component = simulation?.Component;
  const activityMode = activeTab === 'learn' || activeTab === 'practice' || activeTab === 'challenge'
    ? activeTab
    : 'simulation';

  useEffect(() => {
    function onFullscreenChange() {
      setFullscreen(document.fullscreenElement === hostRef.current);
    }
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    setPlaying(false);
    setZoom(1);
    setShowMeasurements(true);
    setResetVersion((value) => value + 1);
    activityStartedAtRef.current = Date.now();
  }, [activeTopic?.topicId]);

  async function toggleFullscreen() {
    if (!hostRef.current) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await hostRef.current.requestFullscreen();
    } catch {
      setFullscreen(false);
    }
  }

  function resetSimulation() {
    setPlaying(false);
    setZoom(1);
    setShowMeasurements(true);
    setResetVersion((value) => value + 1);
    activityStartedAtRef.current = Date.now();
  }

  function recordExploration() {
    if (!simulation || !activeTopic?.topicId) return;
    const elapsedTimeMs = Math.max(0, Date.now() - activityStartedAtRef.current);
    activityStartedAtRef.current = Date.now();
    onSimulationActivity?.({ topicId: activeTopic.topicId, activityType: 'experiment-observation', correct: null, xpEarned: 0, elapsedTimeMs });
  }

  return (
    <section ref={hostRef} className={`simulation-workspace ${playing ? 'simulation-playing' : ''} ${fullscreen ? 'simulation-is-fullscreen' : ''}`} aria-label={`${simulation?.title || 'Physics'} simulation workspace`}>
      <div className="simulation-toolbar">
        <div className="simulation-toolbar-title">
          <span className="simulation-live-dot" />
          <div><strong>{simulation?.title || 'Physics simulation'}</strong><small>{simulation ? 'Interactive workspace' : 'No simulation for this topic yet'}</small></div>
        </div>
        <div className="simulation-toolbar-controls" aria-label="Simulation controls">
          <button type="button" onClick={() => setPlaying((value) => !value)} disabled={!simulation?.supportsPlayback} aria-label={playing ? 'Pause simulation' : 'Play simulation'} title={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={15} /> : <Play size={15} />}</button>
          <button type="button" onClick={resetSimulation} disabled={!simulation} aria-label="Reset simulation" title="Reset"><RotateCcw size={15} /></button>
          <button type="button" onClick={recordExploration} disabled={!simulation} aria-label="Record an experiment observation" title="Record an observation"><ClipboardCheck size={15} /></button>
          <span className="simulation-toolbar-divider" />
          <button type="button" onClick={() => setZoom((value) => Math.max(.8, Number((value - .1).toFixed(1))))} disabled={!simulation || zoom <= .8} aria-label="Zoom out" title="Zoom out"><Minus size={15} /></button>
          <span className="simulation-zoom-value">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((value) => Math.min(1.4, Number((value + .1).toFixed(1))))} disabled={!simulation || zoom >= 1.4} aria-label="Zoom in" title="Zoom in"><Plus size={15} /></button>
          <button type="button" className={showMeasurements ? 'pressed' : ''} onClick={() => setShowMeasurements((value) => !value)} disabled={!simulation?.supportsMeasurements} aria-pressed={showMeasurements} aria-label="Toggle measurements" title="Toggle angles and measurements"><Ruler size={15} /></button>
          <button type="button" onClick={toggleFullscreen} disabled={!simulation} aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}>{fullscreen ? <X size={15} /> : <Maximize2 size={15} />}</button>
        </div>
      </div>

      <div className="simulation-viewport">
        {simulation && Component ? (
          <>
            <div className="simulation-scale" style={{ '--simulation-zoom': zoom }}>
              <Suspense fallback={<div className="simulation-loading" role="status">Loading {simulation.title}…</div>}>
                <Component
                  key={`${activeTopic.topicId}-${resetVersion}`}
                  mode={activityMode}
                  embedded
                  paused={!playing}
                  showMeasurements={showMeasurements}
                  initialXp={totalXp}
                  topicId={activeTopic.topicId}
                  progress={progress}
                  onExperimentStateChange={onExperimentStateChange}
                  onCompleteStage={onCompleteMirrorStage}
                  onChallengeResult={onMirrorChallengeResult}
                  onSimulationActivity={onSimulationActivity}
                />
              </Suspense>
            </div>
            {simulation.supplementary && <div className="simulation-supplementary">
              <p className="supplementary-label">Additional comparison activity</p>
              <Suspense fallback={<div className="simulation-loading">Loading supplementary simulation…</div>}>
                {React.createElement(SIMULATIONS[simulation.supplementary].Component)}
              </Suspense>
              <SimulationMetadata simulation={SIMULATIONS[simulation.supplementary]} />
            </div>}
          </>
        ) : (
          <div className="simulation-unavailable">
            <span className="simulation-unavailable-kicker">SIMULATION IN DEVELOPMENT</span>
            <h2>{activeTopic?.title || 'Choose a curriculum topic'}</h2>
            <p>This topic is available in the NCERT chapter navigation. Its interactive model has not been implemented yet.</p>
            {activeTopic?.formulas?.map((formula) => <div className="simulation-formula" key={formula.expression}><strong>{formula.expression}</strong></div>)}
          </div>
        )}
      </div>
      {simulation && !simulation.supplementary && <SimulationMetadata simulation={simulation} />}
    </section>
  );
}
