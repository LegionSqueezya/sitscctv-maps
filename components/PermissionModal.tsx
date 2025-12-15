'use client';

interface PermissionModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function PermissionModal({ isOpen, onConfirm, onCancel }: PermissionModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm px-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm text-center animate-fade-in-up">
        
        <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
          </svg>
        </div>

        <h2 className="text-lg font-bold text-gray-800 mb-2">Izin Lokasi</h2>
        <p className="text-sm text-gray-600 mb-6 leading-relaxed">
          Kami memerlukan lokasi Anda untuk menunjukkan posisi Anda dan CCTV terdekat di peta Surabaya.
        </p>

        <div className="flex gap-3">
          <button 
            onClick={onCancel}
            className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition"
          >
            Nanti
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 active:bg-blue-800 transition font-medium shadow-md shadow-blue-200"
          >
            Izinkan
          </button>
        </div>
      </div>
    </div>
  );
}