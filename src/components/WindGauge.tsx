import React from 'react';
import { MarineWeather } from '../types';
import { Wind, Compass, Gauge } from 'lucide-react';

interface WindGaugeProps {
  weather: MarineWeather;
}

export const WindGauge: React.FC<WindGaugeProps> = ({ weather }) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      {/* Viento Card */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-4 backdrop-blur-md">
        <div className="text-white/40 text-[10px] uppercase font-bold tracking-wider mb-2">Viento</div>
        <div className="text-white text-2xl font-extrabold tracking-tight">
          {weather.windSpeedKnots} <span className="text-xs font-normal opacity-60">kt</span>
        </div>
        <div className="text-xs text-[#94d2bd] font-medium mt-1">
          {weather.windSpeedKmh} km/h ({weather.windDirectionText})
        </div>
      </div>

      {/* Ráfagas Card */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-4 backdrop-blur-md">
        <div className="text-white/40 text-[10px] uppercase font-bold tracking-wider mb-2">Ráfagas</div>
        <div className="text-white text-2xl font-extrabold tracking-tight">
          {weather.windGustsKmh} <span className="text-xs font-normal opacity-60">km/h</span>
        </div>
        <div className="text-emerald-400 text-[10px] font-semibold mt-1">
          Presión {weather.pressureHpa} hPa
        </div>
      </div>
    </div>
  );
};
