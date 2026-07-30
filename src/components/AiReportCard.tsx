import React from 'react';
import { AiSeaReport } from '../types';
import { Sparkles, AlertTriangle, CheckCircle2, Clock, RefreshCw, Compass } from 'lucide-react';

interface AiReportCardProps {
  report: AiSeaReport | null;
  loading: boolean;
  onRefresh: () => void;
  spotName: string;
}

export const AiReportCard: React.FC<AiReportCardProps> = ({ report, loading, onRefresh, spotName }) => {
  return (
    <div className="relative overflow-hidden bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-xl shadow-2xl">
      {/* Decorative Glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#0a9396]/20 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-white/10 text-[#94d2bd] flex items-center justify-center border border-white/15 shadow-inner">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#94d2bd] block leading-none">
              Gemini AI Sea Intelligence
            </span>
            <h3 className="text-sm font-extrabold text-white font-display mt-0.5">Informe Marino en Directo</h3>
          </div>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5 text-xs font-semibold backdrop-blur-md"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#94d2bd] ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Analizando...' : 'Actualizar'}
        </button>
      </div>

      {loading ? (
        <div className="py-8 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#94d2bd] mx-auto animate-bounce" />
          <p className="text-xs text-white/80 font-medium">
            Procesando boyas, oleaje, viento y temperatura de {spotName} con IA...
          </p>
        </div>
      ) : report ? (
        <div className="space-y-3">
          {/* Summary & Rating */}
          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase text-[#94d2bd]">Valoración Global del Día</span>
              <span className="text-sm font-extrabold text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-xl border border-amber-400/30">
                {report.overallRating}/10
              </span>
            </div>
            <p className="text-xs text-white/90 leading-relaxed font-medium">{report.summary}</p>
          </div>

          {/* Activity suitability badges */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white/5 p-2.5 rounded-2xl border border-white/10">
              <span className="text-[9px] uppercase text-white/40 block font-semibold">Surf</span>
              <span className="text-xs font-extrabold text-[#94d2bd] mt-0.5 block">{report.surfingCondition}</span>
            </div>
            <div className="bg-white/5 p-2.5 rounded-2xl border border-white/10">
              <span className="text-[9px] uppercase text-white/40 block font-semibold">Baño</span>
              <span className="text-xs font-extrabold text-emerald-300 mt-0.5 block">{report.swimmingCondition}</span>
            </div>
            <div className="bg-white/5 p-2.5 rounded-2xl border border-white/10">
              <span className="text-[9px] uppercase text-white/40 block font-semibold">Navegación</span>
              <span className="text-xs font-extrabold text-sky-300 mt-0.5 block">{report.nauticalCondition}</span>
            </div>
          </div>

          {/* Safety Alerts */}
          {report.safetyAlerts && report.safetyAlerts.length > 0 && (
            <div className="bg-rose-500/20 border border-rose-400/30 p-3 rounded-2xl">
              <div className="flex items-center gap-1.5 text-rose-200 text-xs font-bold mb-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Advertencias del Socorrista IA:</span>
              </div>
              <ul className="text-[11px] text-rose-100 space-y-1 list-disc list-inside">
                {report.safetyAlerts.map((alert, idx) => (
                  <li key={idx}>{alert}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommended Activities & Best Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
              <div className="flex items-center gap-1 text-white/50 text-[10px] font-bold uppercase mb-1">
                <CheckCircle2 className="w-3 h-3 text-[#94d2bd]" /> Ideal Para
              </div>
              <div className="flex flex-wrap gap-1">
                {report.recommendedActivities?.map((act, i) => (
                  <span key={i} className="text-[10px] font-semibold bg-[#94d2bd]/20 text-[#94d2bd] px-2 py-0.5 rounded-lg border border-[#94d2bd]/30">
                    {act}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
              <div className="flex items-center gap-1 text-white/50 text-[10px] font-bold uppercase mb-1">
                <Clock className="w-3 h-3 text-sky-300" /> Mejor Franja
              </div>
              <p className="text-xs text-white font-medium leading-snug">{report.bestHoursToVisit}</p>
            </div>
          </div>

          {/* Advice */}
          <div className="text-[11px] text-white/80 bg-white/5 p-2.5 rounded-2xl border border-white/10 italic flex items-start gap-2">
            <Compass className="w-3.5 h-3.5 text-[#94d2bd] shrink-0 mt-0.5" />
            <span>"{report.advice}"</span>
          </div>
        </div>
      ) : null}
    </div>
  );
};
