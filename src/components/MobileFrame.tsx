import React, { useState } from 'react';
import { Waves, Camera, BarChart3, Map, Star, Smartphone, Monitor } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
  activeTab: 'dashboard' | 'webcam' | 'forecast' | 'map' | 'favorites';
  onChangeTab: (tab: 'dashboard' | 'webcam' | 'forecast' | 'map' | 'favorites') => void;
  favoritesCount: number;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({
  children,
  activeTab,
  onChangeTab,
  favoritesCount,
}) => {
  const [isMobileFrameMode, setIsMobileFrameMode] = useState<boolean>(true);

  return (
    <div className="min-h-screen text-slate-100 flex flex-col items-center justify-start p-0 sm:p-4 md:p-6 font-sans antialiased selection:bg-[#0a9396] selection:text-white" style={{ background: 'radial-gradient(circle at 0% 0%, #003d5b 0%, #001219 100%)' }}>
      {/* Top Desktop Bar to toggle Device Frame vs Full View */}
      <div className="hidden sm:flex items-center justify-between w-full max-w-md mb-3 px-2 text-xs text-white/60">
        <div className="flex items-center gap-2 font-medium">
          <span className="w-2 h-2 rounded-full bg-[#94d2bd] animate-pulse" />
          <span className="text-white font-bold tracking-wide">Caubera Ocean</span>
        </div>

        <button
          onClick={() => setIsMobileFrameMode(!isMobileFrameMode)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/10 border border-white/15 hover:border-white/30 text-white/80 hover:text-white transition-all text-[11px] font-semibold backdrop-blur-md"
        >
          {isMobileFrameMode ? (
            <>
              <Monitor className="w-3.5 h-3.5 text-[#94d2bd]" /> Vista Pantalla Completa
            </>
          ) : (
            <>
              <Smartphone className="w-3.5 h-3.5 text-[#94d2bd]" /> Marco de Móvil
            </>
          )}
        </button>
      </div>

      {/* Main Container */}
      <div
        className={`w-full bg-white/5 backdrop-blur-[24px] border border-white/20 transition-all duration-300 flex flex-col relative overflow-hidden shadow-2xl ${
          isMobileFrameMode
            ? 'max-w-md sm:rounded-[48px] sm:ring-1 sm:ring-white/10 min-h-[844px]'
            : 'max-w-4xl rounded-3xl'
        }`}
      >
        {/* Glow accent effect */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20" style={{ background: 'radial-gradient(circle at 100% 100%, #0a9396 0%, transparent 50%)' }} />

        {/* Simulated Smartphone Status Bar */}
        <div className="bg-white/5 px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-bold text-white/60 border-b border-white/10 shrink-0 select-none z-10">
          <span className="tracking-tight text-white/80">09:41</span>
          {/* Brand Badge / Dynamic Notch */}
          <div className="flex items-center gap-1.5 bg-white/10 px-3 py-0.5 rounded-full border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-[#94d2bd] animate-pulse" />
            <span className="text-[10px] uppercase font-extrabold tracking-widest text-[#94d2bd]">Caubera Ocean</span>
          </div>
          <div className="flex items-center gap-1.5 text-white/70">
            <span className="text-[10px]">5G</span>
            <div className="w-5 h-2.5 border border-white/40 rounded-sm p-0.5 flex items-center">
              <div className="h-full w-full bg-[#94d2bd] rounded-2px" />
            </div>
          </div>
        </div>

        {/* Scrollable Main Content Area */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 pb-20 z-10">
          {children}
        </div>

        {/* Fixed Mobile Bottom Tab Bar */}
        <div className="bg-[#001219]/90 backdrop-blur-xl border-t border-white/10 px-4 py-2.5 flex items-around justify-around shrink-0 z-40">
          <button
            onClick={() => onChangeTab('dashboard')}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all ${
              activeTab === 'dashboard' ? 'text-[#94d2bd] font-bold scale-105' : 'text-white/40 hover:text-white/80'
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === 'dashboard' ? 'bg-[#94d2bd]/20' : ''}`}>
              <Waves className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold">Estado</span>
          </button>

          <button
            onClick={() => onChangeTab('webcam')}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all ${
              activeTab === 'webcam' ? 'text-[#94d2bd] font-bold scale-105' : 'text-white/40 hover:text-white/80'
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === 'webcam' ? 'bg-[#94d2bd]/20' : ''}`}>
              <Camera className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold">Cámara</span>
          </button>

          <button
            onClick={() => onChangeTab('forecast')}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all ${
              activeTab === 'forecast' ? 'text-[#94d2bd] font-bold scale-105' : 'text-white/40 hover:text-white/80'
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === 'forecast' ? 'bg-[#94d2bd]/20' : ''}`}>
              <BarChart3 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold">Mareas</span>
          </button>

          <button
            onClick={() => onChangeTab('map')}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all ${
              activeTab === 'map' ? 'text-[#94d2bd] font-bold scale-105' : 'text-white/40 hover:text-white/80'
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === 'map' ? 'bg-[#94d2bd]/20' : ''}`}>
              <Map className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold">Mapa</span>
          </button>

          <button
            onClick={() => onChangeTab('favorites')}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all relative ${
              activeTab === 'favorites' ? 'text-[#94d2bd] font-bold scale-105' : 'text-white/40 hover:text-white/80'
            }`}
          >
            <div className={`p-1 rounded-full ${activeTab === 'favorites' ? 'bg-[#94d2bd]/20' : ''}`}>
              <Star className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-semibold">Alertas</span>
            {favoritesCount > 0 && (
              <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-[#001219]" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
