import React from 'react';
import { MarineWeather } from '../types';
import { Waves, Thermometer, Droplets, Compass } from 'lucide-react';

interface WaveGaugeProps {
  weather: MarineWeather;
}

export const WaveGauge: React.FC<WaveGaugeProps> = ({ weather }) => {
  // Compute visual wave intensity level (0 to 100%)
  const waveHeightPercentage = Math.min(100, Math.max(10, (weather.waveHeight / 3.5) * 100));

  return (
    <div className="bg-white/10 border border-white/10 rounded-[32px] p-5 backdrop-blur-xl shadow-inner">
      <div className="text-[#94d2bd] text-xs font-semibold mb-1 italic tracking-wide text-center">
        Mar de fondo: {weather.swellHeight}m ({weather.swellPeriod}s {weather.swellDirectionText})
      </div>
      
      <div className="text-center my-2">
        <div className="text-white text-7xl font-extrabold tracking-tighter inline-flex items-baseline gap-1">
          {weather.waveHeight.toFixed(1)}
          <span className="text-3xl font-light opacity-60">m</span>
        </div>
      </div>

      <div className="flex justify-center items-center gap-4 text-white/80 text-xs font-medium mb-3">
        <span className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
          ↑ {weather.wavePeriod}s
        </span>
        <span className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
          ↘ {weather.waveDirectionText} ({weather.waveDirection}°)
        </span>
        <span className="text-white/60">
          Máx: <strong className="text-white">{weather.maxWaveHeight.toFixed(1)}m</strong>
        </span>
      </div>

      {/* Wave Height Animated Water Level Bar */}
      <div className="relative w-full h-2.5 bg-black/30 rounded-full overflow-hidden border border-white/10 my-3">
        <div
          className="h-full bg-gradient-to-r from-[#0a9396] to-[#94d2bd] transition-all duration-700 ease-out rounded-full relative"
          style={{ width: `${waveHeightPercentage}%` }}
        >
          <div className="absolute inset-0 bg-white/30 animate-pulse" />
        </div>
      </div>

      {/* Grid Metrics */}
      <div className="grid grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-white/10">
        <div className="bg-white/5 rounded-2xl p-3 border border-white/10 flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#94d2bd]/10 text-[#94d2bd] shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <span className="text-[10px] uppercase font-bold text-white/40 block leading-none tracking-wider">Dirección</span>
            <span className="text-xs font-bold text-white mt-1 block truncate">
              {weather.waveDirectionText} • {weather.waveDirection}°
            </span>
          </div>
        </div>

        <div className="bg-white/5 rounded-2xl p-3 border border-white/10 flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#0a9396]/20 text-[#94d2bd] shrink-0">
            <Thermometer className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <span className="text-[10px] uppercase font-bold text-white/40 block leading-none tracking-wider">Agua</span>
            <span className="text-xs font-bold text-[#94d2bd] mt-1 block truncate">
              {weather.seaTemp}°C <span className="text-[10px] text-white/50 font-normal">({weather.waterClarity})</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
