
import React, { useState, useEffect } from 'react';
import { geminiService } from '../services/geminiService';

export const LibraryDiscovery: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{ text: string; grounding: any[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const findLibraries = () => {
    setLoading(true);
    setError(null);
    
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const result = await geminiService.findLocalLibraries(
            position.coords.latitude,
            position.coords.longitude
          );
          setData(result);
        } catch (e) {
          setError("Failed to fetch local libraries.");
          console.error(e);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setError("Permission denied or location unavailable.");
        setLoading(false);
      }
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-serif font-bold text-slate-900 mb-4">Discover Local Libraries</h2>
        <p className="text-slate-600 max-w-xl mx-auto">
          Beyond the digital stacks, find sanctuary in the physical libraries near your current location.
        </p>
        {!data && !loading && (
          <button 
            onClick={findLibraries}
            className="mt-8 bg-indigo-600 text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700 transition-all shadow-lg flex items-center mx-auto"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Locate Nearby Libraries
          </button>
        )}
      </div>

      {loading && (
        <div className="flex flex-col items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-slate-500 italic">Asking the stars for your nearest literary beacons...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-center">
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 prose prose-slate max-w-none">
            <div className="whitespace-pre-wrap leading-relaxed text-slate-700">
              {data.text}
            </div>
          </div>

          {data.grounding && data.grounding.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.grounding.map((chunk: any, i: number) => chunk.maps && (
                <a 
                  key={i}
                  href={chunk.maps.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center p-4 bg-indigo-50 border border-indigo-100 rounded-xl hover:bg-indigo-100 transition-colors group"
                >
                  <div className="bg-indigo-600 text-white p-2 rounded-lg mr-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </div>
                  <div>
                    <span className="font-bold text-indigo-900 group-hover:underline">
                      {chunk.maps.title || "View on Google Maps"}
                    </span>
                    <p className="text-xs text-indigo-700 mt-1">Open in new tab</p>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
