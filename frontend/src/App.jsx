import React, { useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import TopBar from './components/TopBar.jsx';
import StudyWorkspace from './components/StudyWorkspace.jsx';
import TutorPanel from './components/TutorPanel.jsx';
import curriculumIndex from './curriculum/class10/science/curriculum-index.json';
import chapterNine from './curriculum/class10/science/chapters/chapter-09.json';
import { askOdenTeacher } from './services/odenService.js';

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
  const [edition, setEdition] = useState('Current (2024)');
  const [subject, setSubject] = useState('Science');
  const [canvasOpen, setCanvasOpen] = useState(true);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [studyCards, setStudyCards] = useState([]);
  const [transcript, setTranscript] = useState(INITIAL_TRANSCRIPT);
  const [requestStatus, setRequestStatus] = useState('idle');
  const [requestError, setRequestError] = useState('');
  const [speechRevision, setSpeechRevision] = useState(0);
  const [avatarCommand, setAvatarCommand] = useState({ animation: 'idle', emotion: 'friendly' });
  const [activeChapterId, setActiveChapterId] = useState('chapter-09');
  const [activeTopicId, setActiveTopicId] = useState('reflection-of-light');

  const activeChapter = curriculumIndex.chapters.find(
    (chapter) => chapter.chapterId === activeChapterId,
  );
  const activeTopics = activeChapterId === chapterNine.chapterId
    ? chapterNine.topics
    : [];
  const activeTopic = activeTopics.find((topic) => topic.topicId === activeTopicId);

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
    const firstTopic = chapterId === chapterNine.chapterId
      ? chapterNine.topics[0]
      : null;
    setActiveTopicId(firstTopic?.topicId || '');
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
    setCanvasOpen(false);
    setTranscript(INITIAL_TRANSCRIPT);
    setRequestError('');
    setRequestStatus('idle');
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
        />

        <main className="content-split">
          <StudyWorkspace
            classLevel={classLevel}
            subject={subject}
            bookTitle={selectedBook}
            books={books}
            onSelectBook={setSelectedBook}
            canvasOpen={canvasOpen}
            onToggleCanvas={() => setCanvasOpen((prev) => !prev)}
            studyCards={studyCards}
            onSendPrompt={handleSendPrompt}
            onResetSession={handleResetSession}
            chapters={curriculumIndex.chapters}
            activeChapter={activeChapter}
            onSelectChapter={handleSelectChapter}
            topics={activeTopics}
            activeTopic={activeTopic}
            onSelectTopic={setActiveTopicId}
            requestStatus={requestStatus}
            requestError={requestError}
          />

          <TutorPanel
            collapsed={panelCollapsed}
            onToggleCollapse={() => setPanelCollapsed((prev) => !prev)}
            showHistory={showHistory}
            onToggleHistory={() => setShowHistory((prev) => !prev)}
            transcript={transcript}
            speechRevision={speechRevision}
            avatarCommand={avatarCommand}
          />
        </main>
      </div>
    </div>
  );
}
