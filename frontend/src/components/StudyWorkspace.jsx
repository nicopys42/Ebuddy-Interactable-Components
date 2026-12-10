import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Mic } from 'lucide-react';
import { startVoiceRecognition } from '../services/speechService.js';
import { loadStudyNote, saveStudyNote } from '../services/notesService.js';
import LearningTabs from './physics-studio/LearningTabs.jsx';
import SimulationWorkspace from './physics-studio/SimulationWorkspace.jsx';
import QuizPanel from './quizzes/QuizPanel.jsx';

const MODE_BY_TAB = {
  learn: 'learn',
  simulation: 'simulation',
  practice: 'practice',
  challenge: 'challenge',
  notes: 'simulation',
};

export default function StudyWorkspace({
  classLevel,
  subject,
  activeChapter,
  topics,
  activeTopic,
  studyCards,
  onSendPrompt,
  onResetSession,
  requestStatus,
  requestError,
  activeQuiz,
  progress,
  onSubmitQuiz,
  onCompleteMirrorStage,
  onExperimentStateChange,
  onMirrorChallengeResult,
  onSimulationActivity,
  totalXp,
}) {
  const [activeTab, setActiveTab] = useState('simulation');
  const [inputValue, setInputValue] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [personalNote, setPersonalNote] = useState(() => loadStudyNote(activeTopic?.topicId));
  const recognitionRef = useRef(null);

  useEffect(() => {
    setPersonalNote(loadStudyNote(activeTopic?.topicId));
    setActiveTab('simulation');
  }, [activeTopic?.topicId]);

  useEffect(() => {
    saveStudyNote(activeTopic?.topicId, personalNote);
  }, [activeTopic?.topicId, personalNote]);

  function handleSubmit(event) {
    event.preventDefault();
    const prompt = inputValue.trim();
    if (!prompt || requestStatus === 'loading') return;
    onSendPrompt(prompt);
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

  const topicComplete = progress.completedTopicIds.includes(activeTopic?.topicId);
  const activity = progress.simulationActivity?.[activeTopic?.topicId];

  return (
    <section className="physics-workspace" aria-label="Physics learning workspace">
      <header className="studio-lesson-heading">
        <div>
          <p className="studio-kicker">CLASS {classLevel} {subject.toUpperCase()} · {activeChapter?.chapterId}</p>
          <h1>{activeTopic?.title || activeChapter?.title || 'Select an NCERT topic'}</h1>
        </div>
        <div className="studio-topic-state">
          <span>{activeTopic?.ncertPages?.length ? `NCERT p. ${activeTopic.ncertPages.join(', ')}` : 'NCERT source indexed'}</span>
          <span className={topicComplete ? 'is-complete' : ''}>{topicComplete ? 'Topic complete' : 'In progress'}</span>
        </div>
      </header>

      {activeTopic?.concepts?.length > 0 && <div className="studio-topic-intro" aria-label="Topic summary">
        <p>{activeTopic.concepts[0]}</p>
        {activeTopic.formulas?.[0] && <strong>{activeTopic.formulas[0].expression}</strong>}
      </div>}

      <SimulationWorkspace
        activeTopic={activeTopic}
        activeTab={MODE_BY_TAB[activeTab] ? activeTab : 'simulation'}
        progress={progress}
        totalXp={totalXp}
        onCompleteMirrorStage={onCompleteMirrorStage}
        onExperimentStateChange={onExperimentStateChange}
        onMirrorChallengeResult={onMirrorChallengeResult}
        onSimulationActivity={onSimulationActivity}
      />

      {activity && <div className="studio-activity-summary" aria-live="polite">
        <span>{activity.experimentsAttempted} attempts</span>
        <span>{activity.correctAnswers} correct</span>
        <span>{activity.incorrectAnswers} to revisit</span>
        <span>{Math.floor((activity.learningTimeMs || 0) / 60000)} min recorded</span>
      </div>}

      <section className="studio-learning-section" aria-label="Learning activities">
        <LearningTabs activeTab={activeTab} onChange={setActiveTab} />
        <div className="studio-learning-panel">
          {activeTab === 'learn' && <LearnContent topic={activeTopic} />}
          {activeTab === 'simulation' && <SimulationGuide topic={activeTopic} />}
          {activeTab === 'practice' && (activeQuiz ? <QuizPanel
            key={activeQuiz.quizId}
            quiz={activeQuiz}
            previousAttempt={progress.quizAttempts[activeQuiz.quizId]}
            onSubmit={onSubmitQuiz}
          /> : <EmptyLearningState title="Practice" message="This topic has no reviewed NCERT quiz yet. Use the interactive prediction check in the simulation above." />)}
          {activeTab === 'challenge' && <ChallengeGuide topic={activeTopic} />}
          {activeTab === 'notes' && <NotesContent
            topic={activeTopic}
            cards={studyCards}
            personalNote={personalNote}
            onChangeNote={setPersonalNote}
            onResetSession={onResetSession}
          />}
        </div>
      </section>

      <div className="studio-composer">
        {requestStatus === 'loading' && <p className="request-status" role="status">Asking the configured teacher service…</p>}
        {requestError && <p className="request-error" role="alert">{requestError}</p>}
        {voiceError && <p className="request-error" role="alert">{voiceError}</p>}
        <form className="composer-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="composer-input"
            placeholder={`Ask Oden about ${activeTopic?.title || 'this chapter'}…`}
            value={inputValue}
            disabled={requestStatus === 'loading'}
            onChange={(event) => setInputValue(event.target.value)}
          />
          <button type="button" className={`composer-icon-btn ${listening ? 'listening' : ''}`} onClick={toggleVoiceInput} disabled={requestStatus === 'loading'} title={listening ? 'Stop microphone' : 'Voice input'} aria-label={listening ? 'Stop voice input' : 'Start voice input'} aria-pressed={listening}><Mic size={16} /></button>
          <button type="submit" className={`send-btn ${inputValue.trim() ? 'ready' : ''}`} aria-label="Send message" title="Send" disabled={!inputValue.trim() || requestStatus === 'loading'}><ArrowUp size={16} /></button>
        </form>
      </div>
    </section>
  );
}

function LearnContent({ topic }) {
  if (!topic) return <EmptyLearningState title="Learn" message="Choose a topic from the chapter navigation to see its indexed explanation." />;
  return <div className="learning-copy">
    <div className="learning-panel-heading"><div><p>LEARN · SECTION {topic.section || '—'}</p><h2>{topic.title}</h2></div><span>NCERT p. {topic.ncertPages?.join(', ') || '—'}</span></div>
    {topic.concepts?.length ? topic.concepts.map((concept, index) => <p className="learning-concept" key={`${topic.topicId}-${index}`}>{concept}</p>) : <EmptyLearningState title="Source review in progress" message="The topic is indexed, but its explanation has not yet been reviewed against the textbook." />}
    {topic.formulas?.map((formula) => <div className="learning-formula" key={formula.expression}><strong>{formula.expression}</strong><span>{Object.entries(formula.symbols || {}).map(([symbol, meaning]) => `${symbol}: ${meaning}`).join(' · ')}</span></div>)}
    <details className="learning-sources"><summary>Activities and textbook references</summary><p>Activities: {topic.activities?.join(', ') || 'None indexed'}</p><p>Diagrams: {topic.diagrams?.join(', ') || 'None indexed'}</p></details>
  </div>;
}

function SimulationGuide({ topic }) {
  return <div className="simulation-guide"><div><p className="panel-eyebrow">EXPLORE</p><h2>Change one thing. Watch the model respond.</h2><p>{topic?.activities?.length ? `Try the NCERT activity references: ${topic.activities.join(', ')}.` : 'Use the controls in the simulation above to vary one quantity at a time, then compare the displayed values.'}</p></div><div className="simulation-guide-formula">{topic?.formulas?.[0]?.expression || 'Observe · Predict · Explain'}</div></div>;
}

function ChallengeGuide({ topic }) {
  return <div className="challenge-guide"><div className="challenge-guide-icon">✦</div><div><p className="panel-eyebrow">CHALLENGE</p><h2>Predict first, then test your idea.</h2><p>{topic?.topicId?.includes('mirror') ? 'The mirror lab includes staged ray-diagram challenges. Move the object and explain the image before revealing the result.' : 'Use the simulation’s challenge mode to predict how the ray changes before checking the explanation.'}</p></div></div>;
}

function NotesContent({ topic, cards, personalNote, onChangeNote, onResetSession }) {
  return <div className="notes-panel">
    <label className="personal-note-label" htmlFor="physics-personal-note">My notes · {topic?.title || 'Physics'}</label>
    <textarea id="physics-personal-note" value={personalNote} onChange={(event) => onChangeNote(event.target.value)} placeholder="Write an observation, question, or explanation to remember…" />
    {cards.length > 0 && <div className="oden-notes"><div className="oden-notes-heading"><h3>Oden explanations</h3><button type="button" className="reset-session-btn" onClick={onResetSession}>New Session</button></div>{cards.map((item) => <article key={item.id}><span>{item.tag}</span><h4>{item.title}</h4><p>{item.summary}</p></article>)}</div>}
  </div>;
}

function EmptyLearningState({ title, message }) {
  return <div className="empty-learning-state"><strong>{title}</strong><p>{message}</p></div>;
}
