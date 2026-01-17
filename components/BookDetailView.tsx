
import React, { useEffect, useState } from 'react';
import { BookDetail } from '../types';
import { openLibraryService } from '../services/openLibrary';
import { geminiService } from '../services/geminiService';
import { MetadataViewer } from './MetadataViewer';

interface BookDetailViewProps {
  bookKey: string;
  onBack: () => void;
  onAuthorClick: (authorKey: string) => void;
}

export const BookDetailView: React.FC<BookDetailViewProps> = ({ bookKey, onBack, onAuthorClick }) => {
  const [book, setBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const data = await openLibraryService.getBookDetails(bookKey);
        setBook(data);
        
        // Fetch AI Insight
        setLoadingAi(true);
        const insight = await geminiService.getLibrarianAdvice(
          `Can you give me a brief, fascinating insight or context about the book "${data.title}"?`,
          `This is a book from the Open Library with key ${bookKey}.`
        );
        setAiInsight(insight || '');
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
        setLoadingAi(false);
      }
    };
    fetchDetails();
  }, [bookKey]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!book) return <div>Book not found.</div>;

  const description = typeof book.description === 'string' 
    ? book.description 
    : book.description?.value || 'No description available for this edition.';

  // Attempt to find a cover ID
  const coverId = Array.isArray(book.covers) ? book.covers[0] : null;
  const coverUrl = openLibraryService.getCoverUrl(coverId, 'id', 'L');

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8">
      <div className="flex justify-between items-center mb-8">
        <button 
          onClick={onBack}
          className="flex items-center text-indigo-600 hover:text-indigo-800 transition-colors group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1 transform group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Library
        </button>
        
        {/* Mandatory Courtesy Link */}
        <a 
          href={openLibraryService.getOpenLibraryUrl(bookKey)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-slate-400 hover:text-indigo-600 flex items-center transition-colors"
        >
          View on Open Library
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-4 lg:col-span-3">
          <div className="sticky top-24">
            <div className="rounded-xl overflow-hidden shadow-2xl bg-slate-200">
              <img 
                src={coverUrl} 
                alt={book.title}
                className="w-full h-auto object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${bookKey}/400/600?grayscale`;
                }}
              />
            </div>
            {book.authors && book.authors.length > 0 && (
              <div className="mt-6 text-center">
                <p className="text-sm text-slate-500 uppercase tracking-widest font-bold mb-2">Primary Author</p>
                <button 
                  onClick={() => onAuthorClick(book.authors[0].author.key.replace('/authors/', ''))}
                  className="text-xl font-serif font-bold text-slate-800 hover:text-indigo-600 transition-colors"
                >
                  View Author Profile
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-8 lg:col-span-9">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-2">{book.title}</h1>
          <div className="flex flex-wrap gap-2 mb-8">
            {book.subjects?.slice(0, 8).map((subject: string) => (
              <span key={subject} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full border border-indigo-100">
                {subject}
              </span>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 mb-8">
            <h2 className="text-xl font-bold mb-4 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              About this Work
            </h2>
            <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-line">
              {description}
            </div>
          </div>

          <div className="bg-indigo-900 rounded-2xl p-6 md:p-8 text-white shadow-lg overflow-hidden relative mb-8">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-32 w-32" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div className="relative z-10">
              <h2 className="text-xl font-bold mb-4 flex items-center">
                <span className="flex items-center justify-center h-8 w-8 bg-indigo-500 rounded-full mr-3">
                  ✨
                </span>
                Books at Home's AI Insight
              </h2>
              {loadingAi ? (
                <div className="flex space-x-2 items-center">
                  <div className="h-2 w-2 bg-indigo-200 rounded-full animate-bounce"></div>
                  <div className="h-2 w-2 bg-indigo-200 rounded-full animate-bounce delay-100"></div>
                  <div className="h-2 w-2 bg-indigo-200 rounded-full animate-bounce delay-200"></div>
                  <span className="text-indigo-200 text-sm ml-2">Consulting the archives...</span>
                </div>
              ) : (
                <p className="text-indigo-50 italic leading-relaxed">
                  "{aiInsight}"
                </p>
              )}
            </div>
          </div>

          <MetadataViewer 
            data={book} 
            metadataUrl={openLibraryService.getMetadataUrl(bookKey, 'json')} 
            title="Work"
          />
        </div>
      </div>
    </div>
  );
};
