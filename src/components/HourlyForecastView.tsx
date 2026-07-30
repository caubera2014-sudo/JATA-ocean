import React from 'react';
import { HourlyForecast } from '../types';
import { Clock, Waves, Wind, Thermometer } from 'lucide-react';

interface HourlyForecastViewProps {
  forecast: HourlyForecast[];
}

export const HourlyForecastView: React.FC<HourlyForecastViewProps> = ({ forecast }) => {
  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-md shadow-xl">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#94d2bd]" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Previsión por Horas (Oleaje y Viento)</h3>
        </div>
        <span className="text-[10px] text-white/70 font-semibold bg-white/10 px-2.5 py-1 rounded-full border border-white/10">
          Próximas 24h
        </span>
      </div>

      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
        {forecast.map((item, idx) => (
          <div
            key={idx}
            className="bg-white/5 p-3 rounded-2xl border border-white/10 min-w-[95px] text-center shrink-0 hover:border-white/30 transition-all space-y-1.5 backdrop-blur-sm"
          >
            <span className="text-[11px] font-bold text-white/70 block">{item.time}</span>
            
            <div className="py-1">
              <span className="text-base font-extrabold text-[#94d2bd] font-display block">
                {item.waveHeight}m
              </span>
              <span className="text-[10px] text-white/50 block font-medium">{item.wavePeriod}s</span>
            </div>

            <div className="pt-1.5 border-t border-white/10 text-[10px] text-white/90">
              <span className="font-bold text-sky-300 block">{item.windSpeedKmh} km/h</span>
              <span className="text-white/50 text-[9px] uppercase font-semibold">{item.windDirectionText}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
