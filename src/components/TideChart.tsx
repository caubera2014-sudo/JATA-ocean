import React from 'react';
import { TidePoint, MarineWeather } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';
import { ArrowUpRight, ArrowDownRight, Sun, Eye } from 'lucide-react';

interface TideChartProps {
  tides: TidePoint[];
  weather: MarineWeather;
}

export const TideChart: React.FC<TideChartProps> = ({ tides, weather }) => {
  // Generate smooth 24-hour tide curve points
  const currentHour = new Date().getHours();

  const chartData = Array.from({ length: 25 }, (_, i) => {
    const hourStr = `${String(i).padStart(2, '0')}:00`;
    // Sine wave approximation based on 12.4h tidal period
    const tideHeight = 1.4 + Math.sin((i - 4) * (Math.PI / 6.2)) * 1.1;
    return {
      time: hourStr,
      altura: Math.round(tideHeight * 100) / 100,
      isNow: i === currentHour,
    };
  });

  const isRising = weather.currentTideStatus === 'Subiendo';

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-md shadow-xl">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Tabla y Estado de Mareas</h3>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-lg font-extrabold text-white font-display">
              Marea: <span className={isRising ? 'text-[#94d2bd]' : 'text-amber-300'}>{weather.currentTideStatus}</span>
            </span>
            {isRising ? (
              <ArrowUpRight className="w-5 h-5 text-[#94d2bd]" />
            ) : (
              <ArrowDownRight className="w-5 h-5 text-amber-300" />
            )}
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold text-white/90 bg-white/10 px-3 py-1 rounded-full border border-white/15">
            Coeficiente: 82
          </span>
        </div>
      </div>

      {/* Tide Chart Recharts */}
      <div className="h-36 w-full my-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="tideGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#94d2bd" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#0a9396" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" stroke="#94d2bd" fontSize={10} tickLine={false} interval={5} opacity={0.6} />
            <YAxis stroke="#94d2bd" fontSize={10} tickLine={false} domain={[0, 3]} opacity={0.6} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-[#001219]/90 border border-white/20 p-2 rounded-xl text-xs shadow-xl text-white backdrop-blur-md">
                      <p className="font-bold">{payload[0].payload.time}</p>
                      <p className="text-[#94d2bd]">Altura: {payload[0].value} m</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area type="monotone" dataKey="altura" stroke="#94d2bd" strokeWidth={2.5} fillOpacity={1} fill="url(#tideGradient)" />
            <ReferenceLine x={`${String(currentHour).padStart(2, '0')}:00`} stroke="#ee9b00" strokeDasharray="3 3" label={{ value: 'AHORA', fill: '#ee9b00', fontSize: 9, position: 'top' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* High and Low Tide Times Grid */}
      <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/10">
        {tides.map((tide, idx) => (
          <div key={idx} className="bg-white/5 p-2.5 rounded-2xl border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-white/40 block">{tide.label || (tide.type === 'high' ? 'Pleamar' : 'Bajamar')}</span>
              <span className="text-xs font-bold text-white">{tide.time} hs</span>
            </div>
            <span className={`text-xs font-extrabold ${tide.type === 'high' ? 'text-[#94d2bd]' : 'text-white/60'}`}>
              {tide.height} m
            </span>
          </div>
        ))}
      </div>

      {/* UV & Visibility */}
      <div className="grid grid-cols-2 gap-2 mt-2">
        <div className="bg-white/5 p-2.5 rounded-2xl border border-white/10 flex items-center gap-2 text-xs text-white/80">
          <Sun className="w-4 h-4 text-amber-300 shrink-0" />
          <span>UV: <strong className="text-white">{weather.uvIndex} (Moderado)</strong></span>
        </div>
        <div className="bg-white/5 p-2.5 rounded-2xl border border-white/10 flex items-center gap-2 text-xs text-white/80">
          <Eye className="w-4 h-4 text-[#94d2bd] shrink-0" />
          <span>Visibilidad: <strong className="text-white">{weather.visibilityKm} km</strong></span>
        </div>
      </div>
    </div>
  );
};
