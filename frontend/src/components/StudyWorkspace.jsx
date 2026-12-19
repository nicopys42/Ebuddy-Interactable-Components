import React, { useState, useRef, useEffect } from 'react';
import {
  BookOpen,
  LayoutGrid,
  Sparkles,
  Mic,
  AudioLines,
  ArrowUp,
  ChevronDown,
  Check,
} from 'lucide-react';
import ScientificInquiryLab from './class9_science/Chapter 1/ScientificInquiryLab';
import CellsJourney from './class9_science/Chapter 2/2.0 Cell';
import CellStudy21 from './class9_science/Chapter 2/2.1 Cell';
import CellStructure22 from './class9_science/Chapter 2/2.2 Cell';
import CellInterior23 from './class9_science/Chapter 2/2.3 Cell';
import CellDivision24 from './class9_science/Chapter 2/2.4 Cell';
import CellTheory25 from './class9_science/Chapter 2/2.5 Cell';
import Tissue from './class9_science/Chapter 3/3.1 Tissue';
import TissueGrowth from './class9_science/Chapter 3/3.2 Tissue';
import AnimalTissue from './class9_science/Chapter 3/3.3 Tissue';
import MusculoskeletalSystem from './class9_science/Chapter 3/3.4 Tissue';
import JointSystem from './class9_science/Chapter 3/3.5 Tissue';
import Skeletal from './class9_science/Chapter 3/3.6 Tissue';
import StraightLine from './class9_science/Chapter 4/4.1 Motion';
import GraphRepresentation from './class9_science/Chapter 4/4.2 Motion';
import KinematicEquation from './class9_science/Chapter 4/4.3 Motion';
import MotionPlane from './class9_science/Chapter 4/4.4 Motion';
import AsexualReproduction from './class9_science/Chapter 11/11.1 Reproduction';
import SexualReproduction from './class9_science/Chapter 11/11.2 Reproduction';
import AnimalsReproduction from './class9_science/Chapter 11/11.3 Reproduction';
import variation from './class9_science/Chapter 11/11.4 Reproduction';
import HumanBeings from './class9_science/Chapter 11/11.5 Reproduction';
import Mixture from './class9_science/Chapter 5/5.1 Mixture';
import Solutions from './class9_science/Chapter 5/5.2 Mixture';
import Separation from './class9_science/Chapter 5/5.3 Mixture';
import SeparationHetero from'./class9_science/Chapter 5/5.4 Mixture';
import TyndallEffect from './class9_science/Chapter 5/5.5 Mixture';
import Force from './class9_science/Chapter 6/6.1 Force';
import TypesOfFroces from './class9_science/Chapter 6/6.2 Force';
import Friction from './class9_science/Chapter 6/6.3 Force';
import NewtonsFirstLaw from './class9_science/Chapter 6/6.4 Force';
import NewtonsSecondLaw from './class9_science/Chapter 6/6.5 Force';
import NewtonsThirdLaw from './class9_science/Chapter 6/6.6 Force';
import ForceOnSystem from './class9_science/Chapter 6/6.7 Force';
import Uneven from './class9_science/Chapter 13/13.1 Earth';
import Currents from './class9_science/Chapter 13/13.2 Earth';
import cycle from './class9_science/Chapter 13/13.3 Earth';
import human from './class9_science/Chapter 13/13.4 Earth';
import Work from './class9_science/Chapter 7/7.1 Work';
import Theorem from './class9_science/Chapter 7/7.2 Work';
import FormsOfEnergy from './class9_science/Chapter 7/7.3 Work';
import Energy from './class9_science/Chapter 7/7.4 Work';
import Power from './class9_science/Chapter 7/7.5 Work';
import Machine from './class9_science/Chapter 7/7.6 Work';
import Rediscovery from './class9_science/Chapter 8/8.1 Atoms';
import Models from './class9_science/Chapter 8/8.2 Atoms';
import Neuron from './class9_science/Chapter 8/8.3 Atoms';
import Elements from './class9_science/Chapter 8/8.4 Atoms';
import AtomicNumber from './class9_science/Chapter 8/8.5 Atoms';
import MassNumber from './class9_science/Chapter 8/8.6 Atoms';
import EnergyLevel from './class9_science/Chapter 8/8.7 Atoms';
import Valency from './class9_science/Chapter 8/8.8 Atoms';
import AtomicStructure from './class9_science/Chapter 8/8.9 Atoms';
import Hotspot from './class9_science/Chapter 12/12.1 Patterns';
import Evolution from './class9_science/Chapter 12/12.2 Patterns';
import Classification from './class9_science/Chapter 12/12.3 Patterns';
import NeedClassification from './class9_science/Chapter 12/12.4 Patterns';
import Time from './class9_science/Chapter 12/12.5 Patterns';
import FiveKingdom from './class9_science/Chapter 12/12.6 Patterns';
import Adaptations from './class9_science/Chapter 12/12.7 Patterns';
import Naming from './class9_science/Chapter 12/12.8 Patterns';
import Fossil from './class9_science/Chapter 12/12.9 Patterns';
import Threat from './class9_science/Chapter 12/12.10 Patterns';
import Production from './class9_science/Chapter 10/10.1 Sound';
import Propagation from './class9_science/Chapter 10/10.2 Sound';
import SoundWaves from './class9_science/Chapter 10/10.3 Sound';
import EnergySound from './class9_science/Chapter 10/10.4 Sound';
import Graph from './class9_science/Chapter 10/10.5 Sound';
import Characteristics from './class9_science/Chapter 10/10.6 Sound';
import Reflection from './class9_science/Chapter 10/10.7 Sound';
import  Echolocation from './class9_science/Chapter 10/10.8 Sound';
import Conservation from './class9_science/Chapter 9/9.1 Matter';
import Proportions from './class9_science/Chapter 9/9.2 Matter';
import Daltons from './class9_science/Chapter 9/9.3 Matter';
import Combination from './class9_science/Chapter 9/9.4 Matter';
import Formuale from './class9_science/Chapter 9/9.5 Matter';
import properties from './class9_science/Chapter 9/9.6 Matter';
import MolecularMass from './class9_science/Chapter 9/9.7 Matter';
import FormulaUnit from './class9_science/Chapter 9/9.8 Matter';

const TRY_ASKING_PROMPTS = [
  'Explain chemical displacement reactions',
  'How does photosynthesis work?',
  "What are Newton's laws of motion?",
];

const getQuickChips = (subject) => [
  `Explain an important ${subject} concept`,
  'Show a real-life example',
  'Ask me a quick check-in question',
];
const CURRICULUM = {
  '9-science': [
    {
      id: '1',
      label: '01 · Exploration: Entering the World of Secondary Science ',
      topics: [
        { id: '1.0', label: '1.0 · Scientific Inquiry Lab', component: ScientificInquiryLab },
      ],
    },
    {
      id: '2',
      label: '02 · Cell: The Building Block of Life',
      topics: [
        { id: '2.0', label: '2.0 · Cells Intro', component: CellsJourney },
        { id: '2.1', label: '2.1 · How to Study Cells?', component: CellStudy21 },
        { id: '2.2', label: '2.2 . Structure of a Cell', component: CellStructure22},
        { id: '2.3', label: '2.3 . The Cell Interior', component: CellInterior23},
        { id: '2.4', label: '2.4 . Cell Division', component: CellDivision24},
        { id: '2.5', label: '2.5 . Cell Theory', component: CellTheory25},
      ],
    },
     {
      id: '3',
      label: '03 · Tissues in action',
      topics: [
        { id: '3.1', label: '3.1 · Animal and Plant Tissues', component: Tissue },
        { id: '3.2', label: '3.2 . Tissue and its growth', component: TissueGrowth},
        { id: '3.3', label: '3.3 · Animal Tissues', component: AnimalTissue },
        { id: '3.4', label: '3.4 .  The Musculoskeletal System', component: MusculoskeletalSystem},
        { id: '3.5', label: '3.5 . Types of Joints', component:JointSystem},
        { id: '3.6', label: '3.6 . Skeletal System', component:Skeletal},
      ],
    },
    {
      id: '4',
      label: '04. Describing Motion Around us',
      topics: [
        {id: '4.1', label: '4.1 . Motion in a Straight Line',component:StraightLine},
        {id: '4.2', label: '4.2 . Graphical Representation of Motion', component:GraphRepresentation},
        {id: '4.3', label: '4.3 . Kinematic Equations ', component:KinematicEquation},
        {id: '4.4', label: '4.4 . Motion in a Plane', component:MotionPlane},
        
      ],
    },
    {
      id:'5',
      label: '05. Exploring Mixtures and their Separation',
      topics: [
        {id: '5.1', label: '5.1 . Classification of Mixtures', component:Mixture},
        {id: '5.2', label: '5.2 . Solutions', component:Solutions},
        {id: '5.3', label: '5.3 . Separation Techniques (homo)', component:Separation},
        {id: '5.4', label: '5.4 . Separation Techniques (hetero)',component:SeparationHetero},
        {id: '5.5', label: '5.5 . Tyndall Effect',component:TyndallEffect},
      ],
    },
    {
      id: '6',
      label: '06. How Forces Affect Motion',
      topics: [
        {id: '6.1', label: '6.1 . Concept of Force',component:Force},
        {id: '6.2', label: '6.2 . Balanced and Unbalanced Forces',component:TypesOfFroces},
        {id: '6.3', label: '6.3 . Force of Friction',component:Friction},
        {id: '6.4', label: '6.4 . Newtons First Law of Motion',component:NewtonsFirstLaw},
        {id: '6.5', label: '6.5 . Newtons Second Law of Motion', component:NewtonsSecondLaw},
        {id: '6.6', label: '6.6 . Newtons Third Law of Motion', component:NewtonsThirdLaw},
        {id: '6.7', label: '6.7 . Force acting on System of Objects', component:ForceOnSystem},

      ],
    },
    {
      id: '7',
      label: '07. Work,Energy and Simple Machines',
      topics:[
        {id: '7.1', label: '7.1 . Work done by Constant Force', component:Work},
        {id: '7.2', label: '7.2 . Work-Energy Theorem',component:Theorem},
        {id: '7.3', label: '7.3 . Forms of Energy', component:FormsOfEnergy},
        {id: '7.4', label: '7.4 . Energy', component:Energy},
        {id: '7.5', label: '7.5 . Power', component:Power},
        {id: '7.6', label: '7.6 . Simple Machines', component:Machine},

      ],
    },
    {
      id:'8',
      label: '08. Journey Inside the Atom',
      topics:[
        {id: '8.1', label: '8.1 . Rediscovering the roots of Atomic Theory',component:Rediscovery},
        {id: '8.2', label: '8.2 . Atomic Models',component:Models},
        {id: '8.3', label: '8.3 . Mass of an Atom', component:Neuron},
        {id: '8.4', label: '8.4 . Symbol of Elements',component:Elements},
        {id: '8.5', label: '8.5 . Atomic Number',component:AtomicNumber},
        {id: '8.6', label: '8.6 . Mass Number',component:MassNumber},
        {id: '8.7', label: '8.7 . Energy Levels',component:EnergyLevel},
        {id: '8.8', label: '8.8 . Valency',component:Valency},
        {id: '8.9', label: '8.9 . Atomic Structure', component:AtomicStructure},
      ],
    },
    {
      id: '9',
      label: '09. Atomic Foundations of Matter',
      topics:[
        {id: '9.1', label: '9.1 . Law of Conservation of Mass',component:Conservation},
        {id: '9.2', label: '9.2 . Law of Constant Proportions',component:Proportions},
        {id: '9.3', label: '9.3 . Daltons Atomic Theory',component:Daltons},
        {id: '9.4', label: '9.4 . How atoms Combine',component:Combination},
        {id: '9.5', label: '9.5 . Writing Chemical Formulae',component:Formuale},
        {id: '9.6', label: '9.6 . Properties of Ionic and Covalent Compounds',component:properties},
        {id: '9.7', label: '9.7 . Molecular Mass',component:MolecularMass},
        {id: '9.8', label: '9.8 . Formula Unit Mass of Ionic Compounds',component:FormulaUnit},
      ],
    },
    {
      id: '10',
      label: '10.Sound Waves:Characteristics and Applications',
      topics:[
        {id: '10.1', label: '10.1 . Production of Sound',component:Production},
        {id: '10.2', label: '10.2 . Propagation of Sound', component:Propagation},
        {id: '10.3', label: '10.3 . Sound Waves', component:SoundWaves},
        {id: '10.4', label: '10.4 . Energy of Sound Waves', component:EnergySound},
        {id: '10.5', label: '10.5 . Graphical Representation of a Sound Wave',component:Graph},
        {id: '10.6', label: '10.6 . Characteristics of a Sound Wave', component:Characteristics},
        {id: '10.7', label: '10.7 . Reflection of Sound', component:Reflection},
        {id: '10.8', label: '10.8 .  Echolocation',component: Echolocation},
      ],
    },
    {
      id: '11',
      label: '11. Reproduction: How Life Continues',
      topics:[
        {id: '11.1', label: '11.1 . Asexual Reproduction',component:AsexualReproduction},
        {id: '11.2', label: '11.2 . Sexual Reproduction in Plants', component:SexualReproduction},
        {id: '11.3', label: '11.3 . Sexual Reproduction in Animals', component:AnimalsReproduction},
        {id: '11.4', label: '11.4 . Variation in Reproduction in Animals ', component:variation},
        {id: '11.5', label: '11.5 . Reproduction in HumanBeings', component:HumanBeings},

      ],

    },
    {
      id: '12',
      label: '12. Patterns in Life:Diversity and Classification',
      topics:[
        {id: '12.1', label: '12.1 . India as a Biodiversity Hotspot', component:Hotspot},
        {id: '12.2', label: '12.2 . How Biodiversity Evolved?',component:Evolution},
        {id: '12.3', label: '12.3 . How to classify Organisms',component:Classification},
        {id: '12.4', label: '12.4 . The Need for Classification', component:NeedClassification},
        {id: '12.5', label: '12.5 . Biological Classification Over Time',component:Time},
        {id: '12.6', label: '12.6 . Five Kingdom Classification', component:FiveKingdom},
        {id: '12.7', label: '12.7 . Adaptations as Outcomes of Structural Change',component:Adaptations},
        {id: '12.8', label: '12.8 . Scientific Naming',component:Naming},
        {id: '12.9', label: '12.9 . Fossils as Evidence', component:Fossil},
        {id: '12.10',label: '12.10. Biodiversity Under Threat', component:Threat},
      ],
    },
    {
      id: '13',
      label: '13. Earth as a System: Energy,Matter and life',
      topics:[
        {id: '13.1', label: '13.1 . Uneven Heating of Earth',component:Uneven},
        {id: '13.2', label: '13.2 . Wind and Ocean Currents', component:Currents},
        {id: '13.3', label: '13.3 . Biogeochemical Cycles',component:cycle},
        {id: '13.4', label: '13.4 . Human Impact on Earths Processes',component:human},

      ]
    }

    

  ],
};

const getCurriculumKey = (classLevel, subject) => {
  const s = subject?.toLowerCase() || '';
  const subjectKey = s.includes('science') ? 'science' : s;
  return `${classLevel}-${subjectKey}`;
};



export default function StudyWorkspace({
  classLevel,
  subject,
  bookTitle,
  books,
  onSelectBook,
  canvasOpen,
  onToggleCanvas,
  studyCards,
  onSendPrompt,
  onResetSession,
}) {
  const [inputValue, setInputValue] = useState('');
  const [bookMenuOpen, setBookMenuOpen] = useState(false);
  const [selectedChapterId, setSelectedChapterId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');

  const curriculumKey = getCurriculumKey(classLevel, subject);
  const chapters = CURRICULUM[curriculumKey] || [];
  const activeChapter = chapters.find((c) => c.id === selectedChapterId);
  const activeTopicItem = activeChapter?.topics.find((t) => t.id === selectedTopicId);
  const ActiveTopic = activeTopicItem?.component;

  useEffect(() => {
  setSelectedChapterId('');
  setSelectedTopicId('');
  }, [curriculumKey]);
  const [listening, setListening] = useState(false);
  const bookRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (bookRef.current && !bookRef.current.contains(e.target)) {
        setBookMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSendPrompt(trimmed);
    setInputValue('');
  }

  return (
    <section className="workspace" aria-label="Study workspace">
      <div className="workspace-subheader">
        <div className="book-selector-wrapper" ref={bookRef}>
          <button
            type="button"
            className="book-selector"
            onClick={() => setBookMenuOpen((prev) => !prev)}
          >
            <span className="book-icon-badge">
              <BookOpen size={14} />
            </span>
            <span>{bookTitle}</span>
            <ChevronDown size={13} />
          </button>

          {bookMenuOpen && (
            <div className="dropdown-menu" style={{ minWidth: '215px' }}>
              {books.map((book) => (
                <button
                  key={book}
                  type="button"
                  className={`dropdown-item ${book === bookTitle ? 'selected' : ''}`}
                  onClick={() => {
                    onSelectBook(book);
                    setBookMenuOpen(false);
                  }}
                >
                  <span>{book}</span>
                  {book === bookTitle && <Check size={13} color="#10b981" />}
                </button>
              ))}
            </div>
          )}
        </div>
        {chapters.length > 0 && (
  <>
    <span className="selector-label">CHAPTER</span>
    <select
      className="book-selector"
      value={selectedChapterId}
      onChange={(e) => {
        setSelectedChapterId(e.target.value);
        setSelectedTopicId('');
      }}
      aria-label="Select chapter"
    >
      <option value="" disabled>Select chapter</option>
      {chapters.map((c) => (
        <option key={c.id} value={c.id}>{c.label}</option>
      ))}
    </select>

    <span className="selector-label">TOPIC</span>
    <select
      className="book-selector"
      value={selectedTopicId}
      disabled={!activeChapter}
      onChange={(e) => {
        setSelectedTopicId(e.target.value);
        if (!canvasOpen) onToggleCanvas();
      }}
      aria-label="Select topic"
    >
      <option value="" disabled>
        {activeChapter ? 'Select topic' : 'Select a chapter first'}
      </option>
      {activeChapter?.topics.map((t) => (
        <option key={t.id} value={t.id}>{t.label}</option>
      ))}
    </select>
  </>
)}
        
        
   


        <button
          type="button"
          className={`canvas-btn ${canvasOpen ? 'active' : ''}`}
          onClick={onToggleCanvas}
        >
          <LayoutGrid size={14} />
          <span>Canvas</span>
        </button>
      </div>

      <div className="workspace-center">
        {canvasOpen ? (
          <div className="canvas-panel">
            <div className="study-stream-header">
              <strong>Interactive Study Canvas — {bookTitle}</strong>
              <button
                type="button"
                className="reset-session-btn"
                onClick={onToggleCanvas}
              >
                Close Canvas
              </button>
            </div>
            <div className="canvas-grid-area"
            style = {{
              width:'100%',
              
              minHeight: '65vh',
              display: 'block',
              overflowY: 'auto',
            }}
            >
              {activeTopicItem ? (
  ActiveTopic ? (
    <ActiveTopic key={`${curriculumKey}-${activeTopicItem.id}`} />
  ) : (
    <div style={{ padding: '24px' }}>
      <strong>{activeTopicItem.label}</strong>
      <p>This topic is coming soon.</p>
    </div>
  )
) : chapters.length > 0 ? (
  <div style={{ padding: '24px' }}>Choose a chapter, then a topic, to begin.</div>
) : (
  <>Scratchpad &amp; diagram board ready for Class {classLevel} {subject}.</>
)}
             

             
            </div>
          </div>
        ) : studyCards.length === 0 ? (
          <div className="welcome-card">
            <div className="welcome-badge">
              <Sparkles size={22} strokeWidth={1.8} />
            </div>

            <h1 className="welcome-title">Welcome to your study session</h1>
            <p className="welcome-subtitle">
              Ask Leela any question in the chat or use voice to generate
              interactive, step-by-step study cards with balanced equations,
              diagrams, and quizzes.
            </p>

            <div className="try-asking-label">TRY ASKING:</div>

            <div className="example-prompts">
              {TRY_ASKING_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="example-pill"
                  onClick={() => onSendPrompt(prompt)}
                >
                  &ldquo;{prompt}&rdquo;
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="study-stream">
            <div className="study-stream-header">
              <span>
                Study Session · Class {classLevel} {subject}
              </span>
              <button
                type="button"
                className="reset-session-btn"
                onClick={onResetSession}
              >
                New Session
              </button>
            </div>

            {studyCards.map((item) => (
              <React.Fragment key={item.id}>
                <div className="study-user-bubble">{item.question}</div>
                <div className="study-card">
                  <div className="study-card-tag">
                    <Sparkles size={12} />
                    <span>{item.tag}</span>
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.summary}</p>
                  {item.equation && (
                    <div className="study-equation">{item.equation}</div>
                  )}
                </div>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      <div className="input-dock">
        <div className="quick-chips">
          {getQuickChips(subject).map((chip) => (
            <button
              key={chip}
              type="button"
              className="quick-chip"
              onClick={() => onSendPrompt(chip)}
            >
              {chip}
            </button>
          ))}
        </div>

        <form className="composer-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="composer-input"
            placeholder="Ask anything about this page or equation..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />

          <button
            type="button"
            className={`composer-icon-btn ${listening ? 'listening' : ''}`}
            onClick={() => setListening((prev) => !prev)}
            title={listening ? 'Stop microphone' : 'Voice input'}
            aria-label="Microphone"
          >
            <Mic size={16} />
          </button>

          <button
            type="button"
            className="composer-icon-btn"
            onClick={() => onSendPrompt('Start a voice walkthrough for this chapter')}
            title="Live voice mode"
            aria-label="Voice waveform"
          >
            <AudioLines size={16} />
          </button>

          <button
            type="submit"
            className={`send-btn ${inputValue.trim() ? 'ready' : ''}`}
            aria-label="Send message"
            title="Send"
          >
            <ArrowUp size={16} />
          </button>
        </form>
      </div>
    </section>
  );
}
