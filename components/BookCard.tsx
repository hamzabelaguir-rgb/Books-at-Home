
import React from 'react';
import { Book } from '../types';
import { openLibraryService } from '../services/openLibrary';

interface BookCardProps {
  book: Book;
  onClick: (book: Book) => void;
}

export const BookCard: React.FC<BookCardProps> = ({ book, onClick }) => {
  const coverUrl = openLibraryService.getCoverUrl(book.cover_i, 'id', 'M');
  const author = Array.isArray(book.author_name) ? book.author_name[0] : (book.author_name || 'Unknown Author');
  
  const isAvailable = book.availability?.is_readable;

  return (
    <div 
      onClick={() => onClick(book)}
      className="group cursor-pointer bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
    >
      <div className="aspect-[2/3] overflow-hidden bg-slate-100 relative">
        <img 
          src={coverUrl} 
          alt={book.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${book.key}/400/600?grayscale`;
          }}
        />
        {isAvailable && (
          <div className="absolute top-2 right-2 px-2 py-0.5 bg-emerald-500 text-white text-[10px] font-bold rounded shadow-sm z-10">
            READABLE
          </div>
        )}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-opacity duration-300" />
      </div>
      <div className="p-4">
        <h3 className="font-serif font-bold text-lg line-clamp-1 text-slate-800" title={book.title}>
          {book.title}
        </h3>
        <p className="text-sm text-slate-500 line-clamp-1 mt-1">
          {author}
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded-full">
            {book.first_publish_year || 'N/A'}
          </span>
          {book.edition_count && (
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
              {book.edition_count} Editions
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
