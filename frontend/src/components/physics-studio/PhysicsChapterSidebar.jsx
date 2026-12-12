import React, { useEffect, useState } from 'react';
import { BookOpen, Check, ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

function chapterNumber(chapterId) {
  return String(Number(chapterId.replace('chapter-', ''))).padStart(2, '0');
}

export default function PhysicsChapterSidebar({
  chapters,
  topicsByChapter,
  activeChapterId,
  activeTopicId,
  completedTopicIds = [],
  onSelectChapter,
  onSelectTopic,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
}) {
  const [expandedChapterId, setExpandedChapterId] = useState(activeChapterId);

  useEffect(() => {
    setExpandedChapterId(activeChapterId);
  }, [activeChapterId]);

  return (
    <>
      {mobileOpen && <button type="button" className="chapter-nav-scrim" aria-label="Close chapter navigation" onClick={onCloseMobile} />}
      <aside className={`physics-chapter-nav ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`} aria-label="NCERT chapter navigation">
        <div className="chapter-nav-heading">
          <div className="chapter-nav-title"><BookOpen size={17} /><span>NCERT SCIENCE</span></div>
          <button type="button" onClick={onToggleCollapsed} className="chapter-nav-collapse" aria-label={collapsed ? 'Expand chapter navigation' : 'Collapse chapter navigation'} title={collapsed ? 'Expand' : 'Collapse'}>
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
          <button type="button" onClick={onCloseMobile} className="chapter-nav-mobile-close" aria-label="Close chapter navigation">×</button>
        </div>
        {!collapsed && <p className="chapter-nav-caption">CLASS 10 · ALL CHAPTERS</p>}
        <nav className="chapter-nav-list">
          {chapters.map((chapter) => {
            const topics = topicsByChapter[chapter.chapterId] || [];
            const expanded = expandedChapterId === chapter.chapterId;
            const chapterCompleted = topics.filter((topic) => completedTopicIds.includes(topic.topicId)).length;
            const selectedChapter = chapter.chapterId === activeChapterId;
            return (
              <section key={chapter.chapterId} className={`chapter-nav-group ${selectedChapter ? 'selected-chapter' : ''}`}>
                <button
                  type="button"
                  className="chapter-nav-chapter"
                  title={`Chapter ${chapterNumber(chapter.chapterId)} · ${chapter.title}`}
                  aria-expanded={!collapsed && expanded}
                  onClick={() => {
                    onSelectChapter(chapter.chapterId);
                    setExpandedChapterId(expanded ? '' : chapter.chapterId);
                    onCloseMobile?.();
                  }}
                >
                  <span className="chapter-nav-number">{chapterNumber(chapter.chapterId)}</span>
                  {!collapsed && <><span className="chapter-nav-chapter-name">{chapter.title}</span><span className="chapter-nav-count">{chapterCompleted}/{topics.length}</span>{expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</>}
                </button>
                {!collapsed && expanded && <div className="chapter-nav-topics">
                  {topics.length ? topics.map((topic) => {
                    const completed = completedTopicIds.includes(topic.topicId);
                    return (
                      <button
                        key={topic.topicId}
                        type="button"
                        className={`chapter-nav-topic ${topic.topicId === activeTopicId ? 'active' : ''}`}
                        aria-current={topic.topicId === activeTopicId ? 'page' : undefined}
                        onClick={() => { onSelectTopic(topic.topicId); onCloseMobile?.(); }}
                      >
                        <span className="chapter-nav-topic-mark">{completed ? <Check size={12} /> : <span />}</span>
                        <span>{topic.title}</span>
                      </button>
                    );
                  }) : <p className="chapter-nav-empty">No reviewed topic list yet.</p>}
                </div>}
              </section>
            );
          })}
        </nav>
        {!collapsed && <div className="chapter-nav-footer">Topic names follow the indexed NCERT curriculum.</div>}
      </aside>
    </>
  );
}
