'use client';

import { CCTVCamera } from './Map';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  nearbyCams: (CCTVCamera & { distance: number })[];
  districtStats: [string, number][];
  onSelectCam: (lat: number, lng: number) => void;
}

export default function Sidebar({ isOpen, onClose, nearbyCams, districtStats, onSelectCam }: SidebarProps) {
  return (
    <>
      {/* 1. Overlay Gelap (Dimness 25%) */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-[rgba(0,0,0,0.25)] z-[2001] transition-opacity"
        />
      )}

      {/* 2. Panel Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-80 bg-white z-[2002] shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
        
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between bg-gray-50">
          <h1 className="font-bold text-gray-800 text-lg">SITS CCTV Maps</h1>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full text-gray-500">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-gray-300">
          
          {/* SECTION A: CCTV Terdekat */}
          <div className="mb-6">
            <h3 className="text-blue-600 font-bold mb-3 flex items-center gap-2">
              📍 CCTV Terdekat
              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">{nearbyCams.length}</span>
            </h3>
            
            {nearbyCams.length === 0 ? (
              <p className="text-sm text-gray-400 italic bg-gray-50 p-3 rounded border border-dashed border-gray-200 text-center">
                Aktifkan lokasi (GPS) untuk melihat CCTV terdekat.
              </p>
            ) : (
              <div className="space-y-2">
                {nearbyCams.map((cam) => (
                  <div 
                    key={cam.id}
                    onClick={() => {
                      onSelectCam(cam.latitude, cam.longitude);
                      // Tutup sidebar di mobile agar user bisa melihat peta
                      if (window.innerWidth < 768) onClose(); 
                    }}
                    className="p-3 bg-white hover:bg-blue-50 border border-gray-100 hover:border-blue-200 rounded-lg cursor-pointer transition-all shadow-sm group"
                  >
                    <div className="flex justify-between items-start">
                      <strong className="text-sm text-gray-700 group-hover:text-blue-700 block mb-1">{cam.name}</strong>
                      <span className="text-xs font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded">
                        {(cam.distance / 1000).toFixed(1)} km
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate">{cam.lokasi}</p>
                    
                    <div className="mt-2 flex items-center gap-1">
                       <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                       <span className="text-[10px] text-green-700 font-medium">Active</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION B: Statistik Wilayah */}
          <div>
            <h3 className="text-blue-600 font-bold mb-3">📊 Sebaran per Area</h3>
            <ul className="space-y-1">
              {districtStats.map(([kecamatan, count]) => (
                <li key={kecamatan} className="flex justify-between items-center py-2 px-1 border-b border-gray-50 last:border-none text-sm hover:bg-gray-50 rounded">
                  <span className="text-gray-600 capitalize">{kecamatan}</span>
                  <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs font-bold">{count}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
    </>
  );
}