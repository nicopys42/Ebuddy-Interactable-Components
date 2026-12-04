import React from 'react';
import {
  BookOpen,
  HelpCircle,
  BarChart2,
  MessageSquare,
  Settings,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'tutor', label: 'AI Tutor', icon: BookOpen },
  { id: 'help', label: 'Help', icon: HelpCircle },
  { id: 'analytics', label: 'Progress', icon: BarChart2 },
  { id: 'notes', label: 'Chat Notes', icon: MessageSquare },
];

export default function Sidebar({ activeNav, onSelectNav }) {
  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="sidebar-group">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`sidebar-btn ${activeNav === id ? 'active' : ''}`}
            onClick={() => onSelectNav(id)}
            title={label}
            aria-label={label}
          >
            <Icon size={18} strokeWidth={1.8} />
          </button>
        ))}
      </div>

      <div className="sidebar-group">
        <button
          type="button"
          className={`sidebar-btn ${activeNav === 'settings' ? 'active' : ''}`}
          onClick={() => onSelectNav('settings')}
          title="Settings"
          aria-label="Settings"
        >
          <Settings size={18} strokeWidth={1.8} />
        </button>
      </div>
    </aside>
  );
}
