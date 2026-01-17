
import React, { useState, useEffect } from 'react';
import { ViewState, Book, SortOption } from './types';
import { openLibraryService } from './services/openLibrary';
import { BookCard } from './components/BookCard';
import { BookDetailView } from './components/BookDetailView';
import { AuthorDetailView } from './components/AuthorDetailView';
import { AILibrarianChat } from './components/AILibrarianChat';
import { LibraryDiscovery } from './components/LibraryDiscovery';
import { LegalPage } from './components/LegalPages';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('HOME');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('relevance');
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  
  // Multiple categories for a richer homepage
  const [fictionBooks, setFictionBooks] = useState<any[]>([]);
  const [scienceBooks, setScienceBooks] = useState<any[]>([]);
  const [historyBooks, setHistoryBooks] = useState<any[]>([]);
  const [arabicBooks, setArabicBooks] = useState<any[]>([]);
  
  const [selectedBookKey, setSelectedBookKey] = useState('');
  const [selectedAuthorKey, setSelectedAuthorKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchInitial = async () => {
      setIsLoading(true);
      try {
        // Fetch more than needed initially to ensure we have enough after filtering duplicates
        const [fiction, science, history, arabic] = await Promise.all([
          openLibraryService.getTrending('fiction', 36),
          openLibraryService.getTrending('science', 36),
          openLibraryService.getTrending('history', 36),
          openLibraryService.getTrending('arabic', 36)
        ]);

        const seenKeys = new Set<string>();

        const filterUnique = (books: any[], limit: number) => {
          return books.filter(book => {
            if (seenKeys.has(book.key)) return false;
            seenKeys.add(book.key);
            return true;
          }).slice(0, limit);
        };

        const uniqueFiction = filterUnique(fiction, 24);
        const uniqueScience = filterUnique(science, 12);
        const uniqueHistory = filterUnique(history, 12);
        const uniqueArabic = filterUnique(arabic, 12);

        setFictionBooks(uniqueFiction);
        setScienceBooks(uniqueScience);
        setHistoryBooks(uniqueHistory);
        setArabicBooks(uniqueArabic);
      } catch (e) {
        console.error("Failed to fetch initial books", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitial();
  }, []);

  const handleSearch = async (e: React.FormEvent, customSort?: SortOption) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    const sortToUse = customSort || sortOption;
    setIsLoading(true);
    setView('SEARCH_RESULTS');
    try {
      const results = await openLibraryService.searchBooks(searchQuery, sortToUse);
      setSearchResults(results);
    } catch (e) {
      console.error("Search failed", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSortChange = (newSort: SortOption) => {
    setSortOption(newSort);
    handleSearch({ preventDefault: () => {} } as any, newSort);
  };

  const navigateToBook = (bookKey: string) => {
    setSelectedBookKey(bookKey);
    setView('BOOK_DETAIL');
    window.scrollTo(0, 0);
  };

  const navigateToAuthor = (authorKey: string) => {
    setSelectedAuthorKey(authorKey);
    setView('AUTHOR_DETAIL');
    window.scrollTo(0, 0);
  };

  const renderBookGrid = (books: any[]) => (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
      {books.map((work) => (
        <BookCard 
          key={work.key}
          book={{
            key: work.key,
            title: work.title,
            author_name: work.authors?.map((a: any) => a.name) || work.author_names,
            cover_i: work.cover_id,
            first_publish_year: work.first_publish_year
          }}
          onClick={(b) => navigateToBook(b.key)}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            onClick={() => { setView('HOME'); setSearchQuery(''); }}
            className="flex items-center cursor-pointer group"
          >
            <div className="bg-indigo-900 p-2 rounded-lg mr-3 shadow-md group-hover:rotate-6 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h1 className="text-xl font-serif font-bold tracking-tight text-slate-900 hidden sm:block">
              Books at Home
            </h1>
          </div>

          <form onSubmit={(e) => handleSearch(e)} className="flex-grow max-w-xl mx-4 relative">
            <input 
              type="text" 
              placeholder="Search millions of books, authors..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 border-none rounded-full px-5 py-2 pl-12 text-sm focus:ring-2 focus:ring-indigo-600 transition-all outline-none"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </form>

          <div className="flex items-center gap-4 text-slate-600 font-medium text-sm">
            <button 
              onClick={() => setView('HOME')}
              className={`hover:text-indigo-600 transition-colors ${view === 'HOME' ? 'text-indigo-600' : ''}`}
            >
              Home
            </button>
            <button 
              onClick={() => setView('LIBRARIES')}
              className={`hover:text-indigo-600 transition-colors ${view === 'LIBRARIES' ? 'text-indigo-600' : ''}`}
            >
              Libraries
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow py-8 bg-slate-50">
        {isLoading && (
          <div className="fixed inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="flex flex-col items-center">
               <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
               <p className="text-slate-600 font-medium font-serif italic">Consulting the Grand Archive...</p>
            </div>
          </div>
        )}

        {view === 'HOME' && (
          <div className="max-w-7xl mx-auto px-4">
            <div className="mb-12 py-16 text-center bg-indigo-900 rounded-[2.5rem] text-white overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none overflow-hidden">
                <div className="grid grid-cols-12 gap-4 -rotate-12 scale-150">
                  {Array.from({ length: 24 }).map((_, i) => (
                    <div key={i} className="bg-white h-40 rounded-lg"></div>
                  ))}
                </div>
              </div>
              <div className="relative z-10 px-4">
                <h2 className="text-4xl md:text-6xl font-serif font-bold mb-4">Every book ever written.</h2>
                <p className="text-xl text-indigo-200 max-w-2xl mx-auto mb-8 font-light">
                  Explore millions of titles and connect with the world's knowledge through Books at Home's AI intelligence.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <button 
                    onClick={() => { setSearchQuery('Classics'); handleSearch({ preventDefault: () => {} } as any); }}
                    className="bg-white text-indigo-900 px-8 py-3 rounded-full font-bold hover:bg-indigo-50 transition-colors shadow-lg"
                  >
                    Start Exploring
                  </button>
                  <button 
                    onClick={() => setView('LIBRARIES')}
                    className="bg-indigo-800/50 backdrop-blur-sm border border-indigo-400/30 text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700/50 transition-colors"
                  >
                    Find Local Libraries
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-16">
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-3xl font-serif font-bold text-slate-800 border-l-4 border-indigo-600 pl-4">Explore Arabic Literature</h3>
                  <button onClick={() => {setSearchQuery('arabic'); handleSearch({preventDefault: () => {}} as any)}} className="text-indigo-600 font-semibold hover:underline">View All</button>
                </div>
                {arabicBooks.length > 0 ? renderBookGrid(arabicBooks) : (
                  <div className="py-12 text-center text-slate-400 italic">No Arabic works currently featured.</div>
                )}
              </section>

              <section>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-3xl font-serif font-bold text-slate-800">Featured in Fiction</h3>
                  <button onClick={() => {setSearchQuery('fiction'); handleSearch({preventDefault: () => {}} as any)}} className="text-indigo-600 font-semibold hover:underline">View All</button>
                </div>
                {renderBookGrid(fictionBooks)}
              </section>

              <section>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-3xl font-serif font-bold text-slate-800">Explore Science</h3>
                  <button onClick={() => {setSearchQuery('science'); handleSearch({preventDefault: () => {}} as any)}} className="text-indigo-600 font-semibold hover:underline">View All</button>
                </div>
                {renderBookGrid(scienceBooks)}
              </section>

              <section>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-3xl font-serif font-bold text-slate-800">Legacy of History</h3>
                  <button onClick={() => {setSearchQuery('history'); handleSearch({preventDefault: () => {}} as any)}} className="text-indigo-600 font-semibold hover:underline">View All</button>
                </div>
                {renderBookGrid(historyBooks)}
              </section>
            </div>
          </div>
        )}

        {view === 'SEARCH_RESULTS' && (
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
               <div>
                 <h2 className="text-2xl font-serif font-bold text-slate-800">
                   Results for <span className="text-indigo-600 italic">"{searchQuery}"</span>
                 </h2>
                 <p className="text-slate-500 text-sm mt-1">{searchResults.length} matches found</p>
               </div>
               
               <div className="flex items-center gap-3">
                 <span className="text-sm font-medium text-slate-500">Sort by:</span>
                 <select 
                   value={sortOption}
                   onChange={(e) => handleSortChange(e.target.value as SortOption)}
                   className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-600"
                 >
                   <option value="relevance">Relevance</option>
                   <option value="new">Newest First</option>
                   <option value="old">Oldest First</option>
                   <option value="random">Random</option>
                 </select>
               </div>
            </div>
            
            {searchResults.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
                {searchResults.map((book) => (
                  <BookCard 
                    key={book.key} 
                    book={book} 
                    onClick={(b) => navigateToBook(b.key)} 
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 bg-white rounded-2xl shadow-sm border border-slate-100">
                <div className="text-6xl mb-4 opacity-20">📚</div>
                <h3 className="text-xl font-bold text-slate-700">No books matched your quest.</h3>
                <p className="text-slate-500 mt-2">Try different keywords or check your spelling.</p>
                <button 
                  onClick={() => setView('HOME')}
                  className="mt-6 text-indigo-600 font-bold hover:underline"
                >
                  Return to Home
                </button>
              </div>
            )}
          </div>
        )}

        {view === 'LIBRARIES' && (
          <LibraryDiscovery />
        )}

        {view === 'BOOK_DETAIL' && (
          <BookDetailView 
            bookKey={selectedBookKey} 
            onBack={() => setView(searchResults.length > 0 ? 'SEARCH_RESULTS' : 'HOME')} 
            onAuthorClick={navigateToAuthor}
          />
        )}

        {view === 'AUTHOR_DETAIL' && (
          <AuthorDetailView 
            authorKey={selectedAuthorKey} 
            onBack={() => setView('BOOK_DETAIL')} 
            onBookClick={navigateToBook}
          />
        )}

        {(view === 'PRIVACY' || view === 'DISCLAIMER' || view === 'DMCA' || view === 'ABOUT') && (
          <LegalPage type={view} onBack={() => setView('HOME')} />
        )}
      </main>

      <footer className="bg-slate-900 text-slate-400 pt-16 pb-8 mt-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 lg:col-span-1">
            <div className="flex items-center text-white mb-6">
              <div className="bg-indigo-600 p-1.5 rounded-lg mr-2 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h2 className="text-2xl font-serif font-bold tracking-tight text-white">Books at Home</h2>
            </div>
            <p className="leading-relaxed text-sm mb-6">
              An open project to organize the world's books and make them accessible to everyone from the comfort of their home.
              Built using the <a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">Open Library</a> API.
            </p>
            <div className="flex gap-4">
               {['twitter', 'facebook', 'github', 'instagram'].map(platform => (
                 <a key={platform} href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-indigo-600 transition-colors">
                   <span className="sr-only">{platform}</span>
                   <div className="w-4 h-4 bg-slate-400 rounded-sm opacity-50"></div>
                 </a>
               ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">Navigation</h4>
            <ul className="space-y-4 text-sm">
              <li onClick={() => setView('HOME')} className="cursor-pointer hover:text-white transition-colors">Home Archive</li>
              <li onClick={() => setView('LIBRARIES')} className="cursor-pointer hover:text-white transition-colors">Local Libraries</li>
              <li><a href="https://archive.org" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Digital Archive</a></li>
              <li onClick={() => { setSearchQuery('Shakespeare'); handleSearch({ preventDefault: () => {} } as any); }} className="cursor-pointer hover:text-white transition-colors">Author Search</li>
              <li onClick={() => setView('ABOUT')} className="cursor-pointer hover:text-white transition-colors">About Us</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">Resources</h4>
            <ul className="space-y-4 text-sm">
              <li><a href="https://openlibrary.org/developers/api" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Open Library API</a></li>
              <li><a href="https://ai.google.dev" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Gemini AI Models</a></li>
              <li><a href="https://openlibrary.org/help" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Help Center</a></li>
              <li><a href="https://openlibrary.org/librarians" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Librarian Tools</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">Legal</h4>
            <ul className="space-y-4 text-sm">
              <li onClick={() => setView('PRIVACY')} className="cursor-pointer hover:text-white transition-colors">Privacy Policy</li>
              <li onClick={() => setView('ABOUT')} className="cursor-pointer hover:text-white transition-colors">Terms of Service</li>
              <li onClick={() => setView('DISCLAIMER')} className="cursor-pointer hover:text-white transition-colors">Disclaimer</li>
              <li onClick={() => setView('DMCA')} className="cursor-pointer hover:text-white transition-colors">DMCA Notice</li>
              <li onClick={() => setView('ABOUT')} className="cursor-pointer hover:text-white transition-colors">Accessibility</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Books at Home Digital Library. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-[10px] uppercase tracking-wider font-bold text-slate-500">
            <button onClick={() => setView('PRIVACY')} className="hover:text-indigo-400 transition-colors uppercase">Privacy</button>
            <button onClick={() => setView('DISCLAIMER')} className="hover:text-indigo-400 transition-colors uppercase">Disclaimer</button>
            <button onClick={() => setView('DMCA')} className="hover:text-indigo-400 transition-colors uppercase">DMCA</button>
            <a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer" className="text-indigo-500/50 hover:text-indigo-400 transition-colors uppercase">Open Library Data</a>
          </div>
        </div>
      </footer>

      <AILibrarianChat />
    </div>
  );
};

export default App;
