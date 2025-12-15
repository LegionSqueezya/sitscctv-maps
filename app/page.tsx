'use client';

import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import ControlPanel from '@/components/ControlPanel'; 
import PermissionModal from '@/components/PermissionModal';
import Sidebar from '@/components/Sidebar'; 
import { CCTVCamera } from '@/components/Map'; 
import { haversineDistance, extractKecamatan } from '@/utils/geoHelpers'; 

const MapWithNoSSR = dynamic(() => import('../components/Map'), {
  ssr: false,
  loading: () => (
    <div className="h-screen w-screen flex items-center justify-center bg-gray-100 text-gray-500 font-medium">
      Memuat Peta Surabaya...
    </div>
  )
});

export default function Home() {
  const [cctvData, setCctvData] = useState<CCTVCamera[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false); 

  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null);
  
  const [selectedCctvId, setSelectedCctvId] = useState<number | null>(null);

  const districtStats = useMemo(() => {
    const counts: Record<string, number> = {};
    cctvData.forEach(cam => {
      const kec = extractKecamatan(cam.lokasi);
      counts[kec] = (counts[kec] || 0) + 1;
    });
    return Object.entries(counts).sort(([, a], [, b]) => b - a);
  }, [cctvData]);

  const nearbyCams = useMemo(() => {
    if (!userPos) return [];
    
    return cctvData
      .map(cam => ({
        ...cam,
        distance: haversineDistance(userPos.lat, userPos.lng, cam.latitude, cam.longitude)
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 20); 
  }, [cctvData, userPos]);

  const fetchAllCCTV = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/cctv`);
      const data = await res.json();

      if (Array.isArray(data)) {
        setCctvData(data);
      } else {
        console.error("Bukan array CCTV, mungkin error:", data);
        setCctvData([]);
      }
      
    } catch (error) {
      console.error("Gagal mengambil data CCTV:", error);
      setCctvData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLocateMeClick = () => setShowPermissionModal(true);

  const handleConfirmLocation = () => {
    setShowPermissionModal(false);
    if ('geolocation' in navigator) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLoading(false);
          setUserPos({ lat: latitude, lng: longitude });
          setMapCenter({ lat: latitude, lng: longitude });
          setSidebarOpen(true); 
        }, 
        (error) => {
          setLoading(false);
          alert("Gagal mendeteksi lokasi: " + error.message);
        }
      );
    }
  };
  
  // --- HANDLE SEARCH BARU ---
  const handleSearch = (lat: number, lng: number, id?: number) => {
    setMapCenter({ lat, lng });
    if (id) {
      setSelectedCctvId(id); // Simpan ID agar Map bisa membukanya
    }
  };

  // Handle klik dari Sidebar (sama logicnya, buka popup)
  const handleSidebarSelect = (lat: number, lng: number, id?: number) => {
     setMapCenter({ lat, lng });
     if(id) setSelectedCctvId(id);
  }

  useEffect(() => {
    fetchAllCCTV();
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      
      <Sidebar 
        isOpen={isSidebarOpen}
        onClose={() => setSidebarOpen(false)}
        nearbyCams={nearbyCams}
        districtStats={districtStats}
        onSelectCam={(lat, lng) => handleSidebarSelect(lat, lng)} 
      />

      <button 
        onClick={() => setSidebarOpen(true)}
        className="absolute top-4 left-4 z-[1500] bg-white p-3 rounded-lg shadow-md hover:bg-gray-50 active:scale-95 transition-transform"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>

      <div className="absolute top-0 left-24 z-[1000] w-full pointer-events-none">
        <ControlPanel 
          onSearch={handleSearch} // Panggil fungsi handleSearch yang baru
          isLoading={loading}
          cctvData={cctvData} 
        />
      </div>

      <PermissionModal 
        isOpen={showPermissionModal}
        onConfirm={handleConfirmLocation}
        onCancel={() => setShowPermissionModal(false)}
      />

      <button 
        onClick={handleLocateMeClick}
        className="absolute bottom-10 right-4 z-[1000] bg-white p-3 rounded-full shadow-lg hover:bg-gray-50 active:scale-95 transition-transform"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4B5563" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="2" x2="12" y2="22"></line>
          <line x1="2" y1="12" x2="22" y2="12"></line>
          <circle cx="12" cy="12" r="3" fill="#4B5563"></circle>
        </svg>
      </button>

      <div className="absolute inset-0 z-0">
        <MapWithNoSSR 
          cctvData={cctvData} 
          userLocation={userPos}   
          mapCenter={mapCenter}
          selectedId={selectedCctvId} // --- PROPS BARU ---
        />
      </div>
    </main>
  );
}