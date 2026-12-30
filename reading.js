/* ==========================================
   Reading Tracker (Stage 15)
   ========================================== */

export function initReadingTracker() {
  const readingData = {
    books: [],
    currentBook: null,
    progress: 0
  };

  // Load from localStorage
  try {
    const stored = localStorage.getItem('life-os-reading');
    if (stored) {
      const parsed = JSON.parse(stored);
      readingData.books = parsed.books || [];
      readingData.currentBook = parsed.currentBook || null;
      readingData.progress = parsed.progress || 0;
    }
  } catch (e) {
    console.warn('Failed to load reading data', e);
  }

  // Save to localStorage
  const saveReadingData = (data) => {
    try {
      localStorage.setItem('life-os-reading', JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to save reading data', e);
    }
  };

  const reading = {
    initReadingData: () => readingData,
    addBook: (data) => {
      const book = {
        id: Date.now(),
        title: data.title,
        author: data.author,
        status: data.status || 'reading',
        progress: data.progress || 0,
        notes: data.notes || [],
        favouriteQuotes: data.favouriteQuotes || [],
        createdAt: new Date().toISOString()
      };
      readingData.books = [...readingData.books, book];
      saveReadingData(readingData);
      return book;
    },
    updateProgress: (bookId, progress) => {
      readingData.books = readingData.books.map(b =>
        b.id === bookId ? { ...b, progress } : b
      );
      readingData.currentBook = readingData.books.find(b => b.id === bookId) || null;
      readingData.progress = progress;
      saveReadingData(readingData);
    },
    setCurrentBook: (bookId) => {
      readingData.currentBook = readingData.books.find(b => b.id === bookId) || null;
      saveReadingData(readingData);
    },
    getBooks: () => [...readingData.books],
    getCurrentBook: () => readingData.currentBook,
    getProgress: () => readingData.progress
  };

  return reading;
}

// Export defaults
export default { initReadingTracker };