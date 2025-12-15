'use client';

import { useState, useEffect, useRef } from 'react';

interface CCTVItem {
  id: number;
  name: string;
  lokasi: string;
  latitude: number;
  longitude: number;
}

interface ControlPanelProps {
  // Update Type: onSearch sekarang menerima ID (opsional)
  onSearch: (lat: number, lng: number, id?: number) => void;
  isLoading: boolean;
  cctvData: CCTVItem[]; 
}

export default function ControlPanel({ onSearch, isLoading, cctvData }: ControlPanelProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CCTVItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const wrapperRef = useRef<HTMLDivElement>(null);

  // --- LOGIKA PENCARIAN (Sama seperti sebelumnya) ---
  useEffect(() => {
    if (!cctvData) return;

    if (query.trim().length < 1) { 
      setResults([]); 
      return;
    }

    const lowerQuery = query.toLowerCase();
    
    const matches = cctvData.filter(item => 
      (item.name && item.name.toLowerCase().includes(lowerQuery)) ||
      (item.lokasi && item.lokasi.toLowerCase().includes(lowerQuery))
    );

    matches.sort((a, b) => {
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();
      const startsA = nameA.startsWith(lowerQuery);
      const startsB = nameB.startsWith(lowerQuery);

      if (startsA && !startsB) return -1;
      if (!startsA && startsB) return 1;
      return nameA.localeCompare(nameB);
    });

    setResults(matches.slice(0, 10));
    setShowDropdown(true);

  }, [query, cctvData]); 

  // Event handler click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- UPDATE PENTING DI SINI ---
  const handleSelect = (lat: number | string, lng: number | string, name: string, id: number) => {
    const numLat = parseFloat(lat.toString());
    const numLng = parseFloat(lng.toString());
    
    // Kirim ID ke parent component
    onSearch(numLat, numLng, id);
    setQuery(name);
    setShowDropdown(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && results.length > 0) {
      // Pass ID dari hasil pertama
      handleSelect(results[0].latitude, results[0].longitude, results[0].name, results[0].id);
    }
  };

  return (
    <div ref={wrapperRef} className="w-full flex justify-start pt-4 pr-4 pointer-events-none relative">
      <div className="bg-white rounded-lg shadow-md flex items-center px-4 transition-all duration-300 w-full md:w-[376px] h-12 pointer-events-auto relative z-20 border border-gray-200">
        <div className="text-gray-500 shrink-0">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>

        <input 
          type="text" 
          placeholder="Cari Lokasi CCTV..." 
          className="flex-grow ml-3 outline-none text-gray-700 bg-transparent placeholder-gray-400 min-w-0" 
          style={{ fontSize: '14px' }}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.length >= 1) setShowDropdown(true);
          }}
          onKeyDown={handleKeyDown} 
          onFocus={() => {
            if (query.length >= 1) setShowDropdown(true);
          }}
        />

        {isLoading ? (
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin shrink-0"></div>
        ) : query && (
          <button 
            onClick={() => { setQuery(''); setResults([]); }}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        )}
      </div>

      {showDropdown && results.length > 0 && (
        <div className="absolute top-16 left-0 w-full md:w-[376px] bg-white rounded-lg shadow-xl overflow-hidden z-10 pointer-events-auto animate-fade-in-down border border-gray-100 max-h-[60vh] overflow-y-auto">
          <ul>
            {results.map((item) => (
              <li 
                key={item.id}
                onMouseDown={(e) => {
                  e.preventDefault(); 
                  // Tambahkan item.id di sini
                  handleSelect(item.latitude, item.longitude, item.name, item.id);
                }}
                className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-none flex items-start gap-3 transition-colors group"
              >
                <div className="mt-0.5 text-gray-400 group-hover:text-red-500 shrink-0 transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                     <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">{item.lokasi}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}