import React, { useState } from 'react';
import { CoastalSpot } from '../types';
import { Search, MapPin, Star, Navigation, Radio, ChevronDown, Check, Compass } from 'lucide-react';

interface SpotHeaderProps {
  spots: CoastalSpot[];
  selectedSpot: CoastalSpot;
  onSelectSpot: (spot: CoastalSpot) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onUseMyLocation: () => void;
  loadingLocation: boolean;
}

export const SpotHeader: React.FC<SpotHeaderProps> = ({
  spots,
  selectedSpot,
  onSelectSpot,
  isFavorite,
  onToggleFavorite,
  onUseMyLocation,
  loadingLocation,
}) => {
  const [isOpenSheet, setIsOpenSheet] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSpots = spots.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.province.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-2">
      {/* Top Header Card */}
      <div className="bg-white/10 border border-white/15 rounded-3xl p-4 backdrop-blur-xl shadow-xl">
        <div className="flex items-center justify-between">
          {/* Location Selector Button */}
          <button
            onClick={() => setIsOpenSheet(true)}
            className="flex items-center gap-3 text-left group flex-1 mr-2"
          >
            <div className="w-11 h-11 rounded-2xl bg-white/10 text-[#94d2bd] flex items-center justify-center border border-white/15 shrink-0 group-hover:bg-[#0a9396]/20 transition-all shadow-inner">
              <MapPin className="w-5 h-5 text-[#94d2bd]" />
            </div>
            <div className="overflow-hidden">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-[#94d2bd] tracking-widest">
                  {selectedSpot.province}, {selectedSpot.region}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-white/50 group-hover:text-[#94d2bd] transition-colors" />
              </div>
              <h2 className="text-base font-extrabold text-white truncate font-display group-hover:text-[#94d2bd] transition-colors">
                {selectedSpot.name}
              </h2>
            </div>
          </button>

          {/* Action Buttons: Star & GPS */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onUseMyLocation}
              disabled={loadingLocation}
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-all active:scale-95 disabled:opacity-50 backdrop-blur-md"
              title="Usar mi ubicación GPS"
            >
              <Navigation className={`w-4 h-4 ${loadingLocation ? 'animate-spin text-[#94d2bd]' : 'text-white/80'}`} />
            </button>

            <button
              onClick={onToggleFavorite}
              className={`p-3 rounded-2xl border transition-all active:scale-95 backdrop-blur-md ${
                isFavorite
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  : 'bg-white/10 text-white/50 border-white/15 hover:text-white'
              }`}
              title="Guardar en favoritos"
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Spot Selector Bottom Sheet Modal */}
      {isOpenSheet && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-300">
            {/* Sheet Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-display">Seleccionar Playa o Punto Costero</h3>
                <p className="text-xs text-slate-400">Elige un spot con cámara y boyas en tiempo real</p>
              </div>
              <button
                onClick={() => setIsOpenSheet(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-bold"
              >
                Cerrar
              </button>
            </div>

            {/* Search Input */}
            <div className="p-3 bg-slate-950/60 border-b border-slate-800/80">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Buscar por playa, provincia o región (e.g. Tarifa, Cádiz, Barceloneta...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* List of Spots */}
            <div className="p-3 overflow-y-auto space-y-2 flex-1">
              {filteredSpots.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  No se encontraron puntos costeros para "{searchQuery}".
                </div>
              ) : (
                filteredSpots.map((spot) => {
                  const isSelected = spot.id === selectedSpot.id;
                  return (
                    <button
                      key={spot.id}
                      onClick={() => {
                        onSelectSpot(spot);
                        setIsOpenSheet(false);
                      }}
                      className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300 shadow-md'
                          : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/60 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={spot.webcamSnapshotUrl}
                          alt={spot.name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-800"
                        />
                        <div>
                          <h4 className="text-xs font-bold font-display">{spot.name}</h4>
                          <p className="text-[10px] text-slate-400">{spot.province}, {spot.region}</p>
                          <div className="flex items-center gap-1 mt-1">
                            {spot.popularFor.map((tag, i) => (
                              <span key={i} className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded-md">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0 font-bold">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
