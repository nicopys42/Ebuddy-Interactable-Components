import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import TopBar from './components/TopBar.jsx';
import StudyWorkspace from './components/StudyWorkspace.jsx';
import TutorPanel from './components/TutorPanel.jsx';
import curriculumIndex from './curriculum/class10/science/curriculum-index.json';
import { askOdenTeacher } from './services/odenService.js';
import { completeMirrorStage, getTotalXp, loadProgress, recordMirrorChallengeResult, recordQuizAttempt, recordSimulationActivity, saveProgress, startChapter } from './services/progressService.js';
import PhysicsChapterSidebar from './components/physics-studio/PhysicsChapterSidebar.jsx';
import './components/physics-studio/PhysicsStudio.css';

const chapterRecords = Object.values(import.meta.glob(
  './curriculum/class10/science/chapters/chapter-*.json',
  { eager: true, import: 'default' },
));

const INITIAL_TRANSCRIPT = [
  {
    role: 'Session',
    text: 'Started Class 10 Science study session with Leela.',
  },
  {
    role: 'Leela',
    text: 'Choose a chapter and topic to begin. Explanations from the teacher appear here when the approved Oden service is configured.',
  },
];

export default function App() {
  const [activeNav, setActiveNav] = useState('tutor');
  const [classLevel, setClassLevel] = useState('10');
  const [edition, setEdition] = useState('NCERT Reprint 2026-27');
  const [subject, setSubject] = useState('Science');
  const [chapterNavCollapsed, setChapterNavCollapsed] = useState(false);
  const [mobileChapterNavOpen, setMobileChapterNavOpen] = useState(false);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [studyCards, setStudyCards] = useState([]);
  const [transcript, setTranscript] = useState(INITIAL_TRANSCRIPT);
  const [requestStatus, setRequestStatus] = useState('idle');
  const [requestError, setRequestError] = useState('');
  const [speechRevision, setSpeechRevision] = useState(0);
  const [avatarCommand, setAvatarCommand] = useState({ animation: 'idle', emotion: 'friendly' });
  const [progress, setProgress] = useState(() => startChapter(loadProgress(), 'chapter-09'));
  const [experimentState, setExperimentState] = useState(null);
  const [lastSimulationActivity, setLastSimulationActivity] = useState(null);
  const [activeChapterId, setActiveChapterId] = useState('chapter-09');
  const [activeTopicId, setActiveTopicId] = useState('reflection-of-light');

  const activeChapter = curriculumIndex.chapters.find(
    (chapter) => chapter.chapterId === activeChapterId,
  );
  const activeChapterData = chapterRecords.find((chapter) => chapter.chapterId === activeChapterId);
  const activeTopics = activeChapterData?.topics || [];
  const activeTopic = activeTopics.find((topic) => topic.topicId === activeTopicId);
  const activeQuiz = activeChapterData?.quizzes?.find((quiz) => quiz.topicId === activeTopicId) || null;
  const topicsByChapter = Object.fromEntries(chapterRecords.map((chapter) => [chapter.chapterId, chapter.topics || []]));
  const totalTopics = chapterRecords.reduce((count, chapter) => count + (chapter.topics?.length || 0), 0);
  const totalXp = getTotalXp(progress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const books = [
    `NCERT ${subject} Class ${classLevel}`,
    `NCERT Exemplar ${subject} ${classLevel}`,
    `Quick Revision Notes (${subject})`,
  ];
  const [selectedBook, setSelectedBook] = useState(books[0]);

  function handleChangeClass(nextClass) {
    setClassLevel(nextClass);
    setSelectedBook(`NCERT ${subject} Class ${nextClass}`);
  }

  function handleChangeSubject(nextSubject) {
    setSubject(nextSubject);
    setSelectedBook(`NCERT ${nextSubject} Class ${classLevel}`);
  }

  function handleSelectChapter(chapterId) {
    setActiveChapterId(chapterId);
    setExperimentState(null);
    setLastSimulationActivity(null);
    setProgress((previous) => startChapter(previous, chapterId));
    const firstTopic = chapterRecords.find((chapter) => chapter.chapterId === chapterId)?.topics?.[0];
    setActiveTopicId(firstTopic?.topicId || '');
  }

  function handleSelectTopic(topicId) {
    setActiveTopicId(topicId);
    setExperimentState(null);
    setLastSimulationActivity(null);
  }

  function handleCompleteMirrorStage(stageId) {
    setProgress((previous) => completeMirrorStage(previous, stageId));
  }

  function handleMirrorChallengeResult(result) {
    setLastSimulationActivity({
      topicId: activeTopicId,
      activityType: 'challenge-answer',
      correct: result.correct,
      studentPrediction: result.correct ? 'correct' : 'incorrect',
      question: 'Previous spherical mirror challenge',
    });
    setProgress((previous) => recordMirrorChallengeResult(previous, result));
  }

  function handleSimulationActivity(activity) {
    setLastSimulationActivity(activity);
    setProgress((previous) => recordSimulationActivity(previous, activity));
  }

  function handleSubmitQuiz(quiz, selectedAnswer) {
    setProgress((previous) => recordQuizAttempt(
      previous,
      quiz,
      selectedAnswer,
      activeChapterId,
    ));
  }

  async function handleSendPrompt(promptText) {
    const question = promptText.trim();
    if (!question || requestStatus === 'loading') return;

    const history = transcript;
    setRequestStatus('loading');
    setRequestError('');
    setTranscript((previous) => [...previous, { role: 'You', text: question }]);

    try {
      const teacherResponse = await askOdenTeacher({
        question,
        chapterId: activeChapterId,
        topicId: activeTopicId,
        history,
        simulation: experimentState
          ? {
            ...experimentState,
            ...(lastSimulationActivity ? {
              studentPrediction: lastSimulationActivity.studentPrediction,
              correctAnswer: lastSimulationActivity.correctAnswer,
              wasCorrect: lastSimulationActivity.correct,
              activityType: lastSimulationActivity.activityType,
              question: lastSimulationActivity.question,
            } : {}),
          }
          : null,
      });
      const card = {
        id: Date.now(),
        question,
        tag: `Chapter ${teacherResponse.chapterId.replace('chapter-', '')} · ${teacherResponse.difficulty}`,
        title: activeTopic?.title || activeChapter?.title || selectedBook,
        summary: teacherResponse.answer,
        equation: null,
        sources: teacherResponse.sources,
      };
      setStudyCards((previous) => [...previous, card]);
      setTranscript((previous) => [...previous, { role: 'Leela', text: teacherResponse.answer }]);
      setAvatarCommand(teacherResponse.avatar || { animation: 'explaining', emotion: 'friendly' });
      setSpeechRevision((revision) => revision + 1);
      setRequestStatus('success');
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'The teacher service request failed.');
      setRequestStatus('error');
    }
  }

  function handleResetSession() {
    setStudyCards([]);
    setTranscript(INITIAL_TRANSCRIPT);
    setRequestError('');
    setRequestStatus('idle');
    setExperimentState(null);
    setLastSimulationActivity(null);
    setAvatarCommand({ animation: 'idle', emotion: 'friendly' });
  }

  return (
    <div className="app-shell">
      <Sidebar activeNav={activeNav} onSelectNav={setActiveNav} />

      <div className="main-column">
        <TopBar
          classLevel={classLevel}
          onChangeClass={handleChangeClass}
          edition={edition}
          onChangeEdition={setEdition}
          subject={subject}
          onChangeSubject={handleChangeSubject}
          serviceConfigured={Boolean(import.meta.env.VITE_ODEN_TEACHER_URL)}
          onResetSession={handleResetSession}
          chapters={curriculumIndex.chapters}
          activeChapter={activeChapter}
          topics={activeTopics}
          activeTopic={activeTopic}
          onSelectChapter={handleSelectChapter}
          onSelectTopic={handleSelectTopic}
          bookTitle={selectedBook}
          books={books}
          onSelectBook={setSelectedBook}
          completedTopics={progress.completedTopicIds.length}
          totalTopics={totalTopics}
          xp={totalXp}
          onToggleChapterNavigation={() => {
            if (window.matchMedia('(max-width: 900px)').matches) setMobileChapterNavOpen((value) => !value);
            else setChapterNavCollapsed((value) => !value);
          }}
        />

        <main className="content-split physics-studio-layout">
          <PhysicsChapterSidebar
            chapters={curriculumIndex.chapters}
            topicsByChapter={topicsByChapter}
            activeChapterId={activeChapterId}
            activeTopicId={activeTopicId}
            completedTopicIds={progress.completedTopicIds}
            onSelectChapter={handleSelectChapter}
            onSelectTopic={handleSelectTopic}
            collapsed={chapterNavCollapsed}
            onToggleCollapsed={() => setChapterNavCollapsed((value) => !value)}
            mobileOpen={mobileChapterNavOpen}
            onCloseMobile={() => setMobileChapterNavOpen(false)}
          />
          <StudyWorkspace
            classLevel={classLevel}
            subject={subject}
            studyCards={studyCards}
            onSendPrompt={handleSendPrompt}
            onResetSession={handleResetSession}
            activeChapter={activeChapter}
            topics={activeTopics}
            activeTopic={activeTopic}
            requestStatus={requestStatus}
            requestError={requestError}
            activeQuiz={activeQuiz}
            progress={progress}
            onSubmitQuiz={handleSubmitQuiz}
            onCompleteMirrorStage={handleCompleteMirrorStage}
            onExperimentStateChange={setExperimentState}
            onMirrorChallengeResult={handleMirrorChallengeResult}
            onSimulationActivity={handleSimulationActivity}
            totalXp={totalXp}
          />

          <TutorPanel
            collapsed={panelCollapsed}
            onToggleCollapse={() => setPanelCollapsed((prev) => !prev)}
            showHistory={showHistory}
            onToggleHistory={() => setShowHistory((prev) => !prev)}
            transcript={transcript}
            speechRevision={speechRevision}
            avatarCommand={avatarCommand}
            activeTopic={activeTopic}
            onSendPrompt={handleSendPrompt}
            requestStatus={requestStatus}
          />
        </main>
      </div>
    </div>
  );
}
