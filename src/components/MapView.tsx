import React, { useEffect, useRef } from 'react';
import { CoastalSpot, FlagStatus } from '../types';
import L from 'leaflet';
import { MapPin, Navigation, Waves } from 'lucide-react';

interface MapViewProps {
  spots: CoastalSpot[];
  selectedSpot: CoastalSpot;
  onSelectSpot: (spot: CoastalSpot) => void;
}

export const MapView: React.FC<MapViewProps> = ({ spots, selectedSpot, onSelectSpot }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map if not already initialized
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [selectedSpot.lat, selectedSpot.lng],
        zoom: 7,
        zoomControl: false,
      });

      // Dark Mode OpenStreetMap Tile Layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 18,
      }).addTo(map);

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView([selectedSpot.lat, selectedSpot.lng], 8, { animate: true });
    }

    const map = mapInstanceRef.current;

    // Remove existing markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Add Markers for all coastal spots
    spots.forEach((spot) => {
      const isSelected = spot.id === selectedSpot.id;

      // Custom marker HTML
      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `
          <div class="relative group cursor-pointer">
            <div class="w-8 h-8 rounded-full ${isSelected ? 'bg-cyan-500 ring-4 ring-cyan-400/30' : 'bg-slate-900'} text-white border-2 border-white flex items-center justify-center shadow-2xl transition-all hover:scale-110">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="${isSelected ? 'text-slate-950' : 'text-cyan-400'}"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>
            </div>
            ${isSelected ? '<div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-cyan-400 rotate-45"></div>' : ''}
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      const marker = L.marker([spot.lat, spot.lng], { icon: customIcon }).addTo(map);

      marker.on('click', () => {
        onSelectSpot(spot);
      });
    });

    // Resize observer fix for Leaflet in dynamic tabs
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

  }, [spots, selectedSpot, onSelectSpot]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative">
      <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-slate-200">Red de Boyas y Puntos Costeros</h3>
        </div>
        <span className="text-[10px] text-slate-400 font-semibold uppercase bg-slate-800 px-2 py-0.5 rounded-full">
          {spots.length} Playas
        </span>
      </div>

      <div ref={mapContainerRef} className="h-72 w-full z-0" />

      {/* Selected Spot Quick Info Floating Bar */}
      <div className="p-3 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
            <Waves className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-100">{selectedSpot.name}</h4>
            <p className="text-[10px] text-slate-400">{selectedSpot.province}, {selectedSpot.region}</p>
          </div>
        </div>

        <button
          onClick={() => {
            if (mapInstanceRef.current) {
              mapInstanceRef.current.setView([selectedSpot.lat, selectedSpot.lng], 11, { animate: true });
            }
          }}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-semibold flex items-center gap-1 border border-slate-700"
        >
          <Navigation className="w-3 h-3" />
          Zoom
        </button>
      </div>
    </div>
  );
};
