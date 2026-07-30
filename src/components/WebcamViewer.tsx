import React, { useState, useEffect } from 'react';
import { CoastalSpot, MarineWeather } from '../types';
import { Camera, Radio, Maximize2, RefreshCw, Volume2, VolumeX, Eye, ShieldCheck, Sparkles } from 'lucide-react';

interface WebcamViewerProps {
  spot: CoastalSpot;
  weather: MarineWeather;
}

export const WebcamViewer: React.FC<WebcamViewerProps> = ({ spot, weather }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [cameraAngle, setCameraAngle] = useState<'Panorámica' | 'Zona de Olas' | 'Orilla y Puesto'>('Panorámica');
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isSnapshotCaptured, setIsSnapshotCaptured] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCaptureSnapshot = () => {
    setIsSnapshotCaptured(true);
    setTimeout(() => setIsSnapshotCaptured(false), 2000);
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-md shadow-2xl">
      {/* Top Webcam Bar */}
      <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-rose-500/10 text-rose-400 px-2.5 py-1 rounded-full border border-rose-500/30 font-bold text-[11px] animate-pulse">
            <Radio className="w-3.5 h-3.5 text-rose-500" />
            <span>EN DIRECTO HD</span>
          </div>
          <span className="text-xs font-bold text-slate-200 hidden sm:inline">{spot.name}</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-[11px] text-slate-400 font-mono">{currentTime}</span>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Sonido del mar"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
          </button>
        </div>
      </div>

      {/* Live Video / Snapshot Feed Container */}
      <div className="relative aspect-video w-full bg-slate-950 overflow-hidden group">
        <img
          src={spot.webcamSnapshotUrl}
          alt={`Cámara en vivo ${spot.name}`}
          className={`w-full h-full object-cover transition-transform duration-700 ${isPlaying ? 'scale-105' : 'scale-100 filter brightness-75'}`}
        />

        {/* Live Video Subtle Water Ripple Overlay Simulation */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/40 pointer-events-none" />

        {/* Live Weather HUD Overlay */}
        <div className="absolute top-3 left-3 bg-slate-950/70 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/10 text-white text-[11px] font-medium space-y-0.5">
          <p className="font-bold flex items-center gap-1 text-cyan-300">
            <Eye className="w-3 h-3" /> Cam 01 • {cameraAngle}
          </p>
          <div className="flex items-center gap-2 text-[10px] text-slate-300">
            <span>Ola: <strong>{weather.waveHeight}m</strong></span>
            <span>Viento: <strong>{weather.windSpeedKmh}km/h {weather.windDirectionText}</strong></span>
          </div>
        </div>

        {/* Flag Status Watermark */}
        <div className="absolute top-3 right-3">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border shadow-lg ${
            weather.flagStatus === 'green' ? 'bg-emerald-500/80 text-slate-950 border-emerald-300' :
            weather.flagStatus === 'yellow' ? 'bg-amber-400/90 text-slate-950 border-amber-200' :
            'bg-rose-600/90 text-white border-rose-300'
          }`}>
            Bandera {weather.flagStatus === 'green' ? 'Verde' : weather.flagStatus === 'yellow' ? 'Amarilla' : 'Roja'}
          </span>
        </div>

        {/* Camera Feed Watermark */}
        <div className="absolute bottom-3 left-3 text-[10px] text-white/70 font-mono tracking-widest uppercase">
          ESTADO_MAR_LIVE // CAM_FEED_STREAM_OK
        </div>

        {/* Floating Snapshot Notification */}
        {isSnapshotCaptured && (
          <div className="absolute inset-0 bg-white/20 backdrop-blur-sm flex items-center justify-center animate-fade-in">
            <div className="bg-slate-900 border border-cyan-500 text-cyan-300 px-4 py-2 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-2xl">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Captura guardada en la galería
            </div>
          </div>
        )}
      </div>

      {/* Camera Controls & Angle Switcher */}
      <div className="p-3 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto text-xs py-0.5">
          {(['Panorámica', 'Zona de Olas', 'Orilla y Puesto'] as const).map((angle) => (
            <button
              key={angle}
              onClick={() => setCameraAngle(angle)}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all text-[11px] whitespace-nowrap ${
                cameraAngle === angle
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              {angle}
            </button>
          ))}
        </div>

        <button
          onClick={handleCaptureSnapshot}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 shrink-0 active:scale-95 transition-all"
        >
          <Camera className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">Capturar</span>
        </button>
      </div>
    </div>
  );
};
