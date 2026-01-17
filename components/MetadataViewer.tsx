
import React, { useState } from 'react';

interface MetadataViewerProps {
  data: any;
  metadataUrl: string;
  title: string;
}

export const MetadataViewer: React.FC<MetadataViewerProps> = ({ data, metadataUrl, title }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mt-8 border-t border-slate-200 pt-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          Bibliographic Metadata
        </h3>
        <div className="flex gap-2">
          <a 
            href={metadataUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-md transition-colors flex items-center"
          >
            Raw JSON
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-md transition-colors font-bold"
          >
            {isOpen ? 'Hide Structured Data' : 'View Structured Data'}
          </button>
        </div>
      </div>
      
      {isOpen && (
        <div className="bg-slate-900 rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="px-4 py-2 bg-slate-800 flex justify-between items-center">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">{title} Object</span>
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              <div className="w-2 h-2 rounded-full bg-amber-500"></div>
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            </div>
          </div>
          <pre className="p-4 text-xs font-mono text-indigo-300 overflow-x-auto max-h-96 custom-scrollbar">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
      
      <p className="text-[10px] text-slate-400 mt-4 leading-relaxed italic">
        This structured data is provided via the Open Library API. You can access it for any record by appending .json, .rdf, or .yml to the Open Library identifier.
      </p>
    </div>
  );
};
