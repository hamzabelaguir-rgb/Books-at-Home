
import React, { useEffect, useState } from 'react';
import { AuthorDetail } from '../types';
import { openLibraryService } from '../services/openLibrary';
import { MetadataViewer } from './MetadataViewer';

interface AuthorDetailViewProps {
  authorKey: string;
  onBack: () => void;
  onBookClick: (bookKey: string) => void;
}

export const AuthorDetailView: React.FC<AuthorDetailViewProps> = ({ authorKey, onBack, onBookClick }) => {
  const [author, setAuthor] = useState<any>(null);
  const [works, setWorks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuthor = async () => {
      setLoading(true);
      try {
        const data = await openLibraryService.getAuthorDetails(authorKey);
        setAuthor(data);
        
        // Fetch author's works (simple approximation for this demo)
        const worksResponse = await fetch(`https://openlibrary.org/authors/${authorKey}/works.json?limit=10`);
        const worksData = await worksResponse.json();
        setWorks(worksData.entries || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchAuthor();
  }, [authorKey]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!author) return <div>Author profile not found.</div>;

  const bio = typeof author.bio === 'string' 
    ? author.bio 
    : author.bio?.value || 'No biography available for this author.';

  const portraitUrl = `https://covers.openlibrary.org/a/olid/${authorKey}-L.jpg`;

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
          Back
        </button>
        <a 
          href={openLibraryService.getOpenLibraryUrl(`/authors/${authorKey}`)}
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

      <div className="flex flex-col md:flex-row gap-12 mb-12">
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="aspect-square rounded-full overflow-hidden border-4 border-white shadow-xl bg-slate-200">
             <img 
               src={portraitUrl} 
               alt={author.name}
               className="w-full h-full object-cover"
               onError={(e) => {
                 (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${authorKey}/300/300?grayscale`;
               }}
             />
          </div>
          <div className="mt-6 text-center md:text-left">
            <h1 className="text-3xl font-serif font-bold text-slate-900">{author.name}</h1>
            <p className="text-slate-500 mt-2">
              {author.birth_date} {author.death_date ? `— ${author.death_date}` : ''}
            </p>
          </div>
        </div>

        <div className="flex-grow">
          <h2 className="text-xl font-bold text-slate-800 mb-4 border-b pb-2">Biography</h2>
          <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed mb-8">
            {bio}
          </div>
          
          <MetadataViewer 
            data={author} 
            metadataUrl={openLibraryService.getMetadataUrl(`/authors/${authorKey}`, 'json')} 
            title="Author"
          />
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-serif font-bold text-slate-900 mb-6 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1m-6 10a2 2 0 01-2-2v-5a2 2 0 012-2h5a2 2 0 012 2v5a2 2 0 01-2 2h-5z" />
          </svg>
          Notable Works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {works.map((work) => (
            <div 
              key={work.key}
              onClick={() => onBookClick(work.key)}
              className="p-4 bg-white rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer flex gap-4 items-center"
            >
              <div className="w-12 h-16 bg-slate-100 rounded overflow-hidden flex-shrink-0">
                <img 
                  src={openLibraryService.getCoverUrl(work.covers?.[0], 'id', 'S')} 
                  alt={work.title} 
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-medium text-slate-700 line-clamp-2">{work.title}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
