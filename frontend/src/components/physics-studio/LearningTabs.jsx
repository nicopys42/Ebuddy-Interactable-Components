import React from 'react';
import { BookOpen, ClipboardList, FlaskConical, NotebookPen, Trophy } from 'lucide-react';

const TABS = [
  { id: 'learn', label: 'Learn', Icon: BookOpen },
  { id: 'simulation', label: 'Simulation', Icon: FlaskConical },
  { id: 'practice', label: 'Practice', Icon: ClipboardList },
  { id: 'challenge', label: 'Challenge', Icon: Trophy },
  { id: 'notes', label: 'Notes', Icon: NotebookPen },
];

export default function LearningTabs({ activeTab, onChange }) {
  return (
    <nav className="learning-tabs" aria-label="Learning activities">
      {TABS.map(({ id, label, Icon }) => (
        <button key={id} type="button" className={activeTab === id ? 'active' : ''} aria-current={activeTab === id ? 'page' : undefined} onClick={() => onChange(id)}>
          <Icon size={15} /><span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
