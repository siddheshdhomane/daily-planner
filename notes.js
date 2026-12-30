/* ==========================================
   Notes and Knowledge Library (Stage 15)
   ========================================== */

export function initNotesLibrary() {
  const notesData = {
    notes: [],
    folders: ['General', 'Work', 'Academic', 'Personal'],
    trash: []
  };

  // Load from localStorage
  try {
    const stored = localStorage.getItem('life-os-notes');
    if (stored) {
      const parsed = JSON.parse(stored);
      notesData.notes = parsed.notes || [];
      notesData.folders = parsed.folders || ['General', 'Work', 'Academic', 'Personal'];
      notesData.trash = parsed.trash || [];
    }
  } catch (e) {
    console.warn('Failed to load notes data', e);
  }

  // Save to localStorage
  const saveNotesData = (data) => {
    try {
      localStorage.setItem('life-os-notes', JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to save notes data', e);
    }
  };

  const notes = {
    initNotesData: () => notesData,
    addNote: (data) => {
      const note = {
        id: Date.now(),
        title: data.title || 'Untitled',
        content: data.content || '',
        folder: data.folder || 'General',
        tags: data.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      notesData.notes = [note, ...notesData.notes];
      saveNotesData(notesData);
      return note;
    },
    getNotes: () => [...notesData.notes],
    getNotesByFolder: (folder) => notesData.notes.filter(n => n.folder === folder),
    getTrashNotes: () => [...notesData.trash],
    moveToFolder: (noteId, folder) => {
      const note = notesData.notes.find(n => n.id === noteId);
      if (note) {
        note.folder = folder;
        note.updatedAt = new Date().toISOString();
        saveNotesData(notesData);
      }
    },
    deleteNote: (noteId) => {
      const note = notesData.notes.find(n => n.id === noteId);
      if (note) {
        notesData.trash = [note, ...notesData.trash];
        notesData.notes = notesData.notes.filter(n => n.id !== noteId);
        saveNotesData(notesData);
      }
    },
    restoreNote: (noteId) => {
      const note = notesData.trash.find(n => n.id === noteId);
      if (note) {
        notesData.trash = notesData.trash.filter(n => n.id !== noteId);
        notesData.notes = [note, ...notesData.notes];
        saveNotesData(notesData);
      }
    },
    addTag: (noteId, tag) => {
      const note = notesData.notes.find(n => n.id === noteId);
      if (note && !note.tags.includes(tag)) {
        note.tags = [...note.tags, tag];
        note.updatedAt = new Date().toISOString();
        saveNotesData(notesData);
      }
    },
    searchNotes: (query) => {
      const lowerQuery = query.toLowerCase();
      return notesData.notes.filter(n =>
        n.title.toLowerCase().includes(lowerQuery) ||
        n.content.toLowerCase().includes(lowerQuery) ||
        n.tags.some(t => t.toLowerCase().includes(lowerQuery))
      );
    }
  };

  return notes;
}

// Export defaults
export default { initNotesLibrary };