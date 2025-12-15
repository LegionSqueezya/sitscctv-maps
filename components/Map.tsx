'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css';
import 'leaflet-defaulticon-compatibility';

const cctvIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/128/2776/2776067.png", 
  iconSize: [35, 35], 
  iconAnchor: [17, 35], 
  popupAnchor: [0, -35]
});

const userIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/128/64/64572.png", 
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

export interface CCTVCamera {
  id: number;
  name: string;
  lokasi: string;
  latitude: number;
  longitude: number;
}

interface MapProps {
  cctvData: CCTVCamera[];
  userLocation: { lat: number; lng: number } | null;
  mapCenter: { lat: number; lng: number } | null;
  selectedId: number | null; // --- PROPS BARU DITERIMA ---
}

function RecenterAutomatically({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    
    map.flyTo([lat, lng], 18, {
      animate: true,
      duration: 1.5
    });
  }, [lat, lng, map]);
  return null;
}

export default function Map({ cctvData, userLocation, mapCenter, selectedId }: MapProps) {
  const defaultCenter: [number, number] = [-7.2575, 112.7521];

  const markerRefs = useRef<{[key: number]: L.Marker | null}>({});

  
  useEffect(() => {
    if (selectedId && markerRefs.current[selectedId]) {
      const marker = markerRefs.current[selectedId];
      if (marker) {
        
        setTimeout(() => {
          marker.openPopup();
        }, 1000); 
      }
    }
  }, [selectedId]);

  return (
    <MapContainer 
      center={defaultCenter} 
      zoom={13} 
      scrollWheelZoom={true} 
      zoomControl={false}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {mapCenter && (
        <RecenterAutomatically lat={mapCenter.lat} lng={mapCenter.lng} />
      )}

      {userLocation && (
        <>
          <Circle 
            center={[userLocation.lat, userLocation.lng]}
            radius={1000} 
            pathOptions={{ 
              color: '#1d4ed8',      
              fillColor: '#3b82f6',  
              fillOpacity: 0.2,      
              weight: 2,             
              dashArray: '5, 10'     
            }} 
          />
          <Marker 
            position={[userLocation.lat, userLocation.lng]} 
            icon={userIcon}
            zIndexOffset={1000} 
          >
            <Popup>Lokasi Anda Saat Ini</Popup>
          </Marker>
        </>
      )}

      <MarkerClusterGroup chunkedLoading> 
        {cctvData.map((cam) => (
          <Marker 
            key={cam.id} 
            position={[cam.latitude, cam.longitude]}
            icon={cctvIcon}
            
            ref={(element) => {
              if (element) {
                markerRefs.current[cam.id] = element;
              }
            }}
          >
            <Popup>
              <div className="p-1 min-w-[150px]">
                <h3 className="font-bold text-gray-800 text-sm mb-1">{cam.name}</h3>
                <div className="flex items-start gap-2 text-xs text-gray-600 mb-2">
                  <span>{cam.lokasi}</span>
                </div>
                <div className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-green-100 text-green-800 border border-green-200">
                  <span className="w-1.5 h-1.5 mr-1.5 bg-green-500 rounded-full"></span>
                  Active
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MarkerClusterGroup>

    </MapContainer>
  );
}