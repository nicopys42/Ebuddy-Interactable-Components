const STORAGE_KEY = 'ebuddy.physicsStudio.notes.v1';

function readNotes() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function loadStudyNote(topicId) {
  if (!topicId || typeof window === 'undefined') return '';
  return typeof readNotes()[topicId] === 'string' ? readNotes()[topicId] : '';
}

export function saveStudyNote(topicId, text) {
  if (!topicId || typeof window === 'undefined') return false;
  try {
    const notes = readNotes();
    notes[topicId] = String(text).slice(0, 20000);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}
