import React from 'react';
import { FlagStatus } from '../types';
import { ShieldCheck, AlertTriangle, XCircle, Info, Biohazard } from 'lucide-react';

interface FlagBannerProps {
  status: FlagStatus;
  spotName: string;
}

export const FlagBanner: React.FC<FlagBannerProps> = ({ status, spotName }) => {
  const getFlagDetails = () => {
    switch (status) {
      case 'green':
        return {
          color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
          flagBg: 'bg-emerald-500',
          title: 'Bandera Verde: Baño Permitido',
          desc: 'Mar en calma o moderado. Condiciones seguras para el baño y deportes acuáticos.',
          icon: ShieldCheck,
        };
      case 'yellow':
        return {
          color: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          flagBg: 'bg-amber-400',
          title: 'Bandera Amarilla: Precaución',
          desc: 'Existe algún riesgo por oleaje, corrientes o viento. Baño con precaución donde se haga pie.',
          icon: AlertTriangle,
        };
      case 'red':
        return {
          color: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          flagBg: 'bg-rose-600',
          title: 'Bandera Roja: Prohibido el Baño',
          desc: 'Peligro grave por fuerte oleaje, corrientes intensas o mal tiempo. Prohibido entrar al agua.',
          icon: XCircle,
        };
      case 'purple':
        return {
          color: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
          flagBg: 'bg-purple-600',
          title: 'Bandera Morada: Fauna Marina / Medusas',
          desc: 'Presencia de carabelas portuguesas, medusas o fauna peligrosa en la zona.',
          icon: Biohazard,
        };
      case 'black':
      default:
        return {
          color: 'bg-slate-800 text-slate-300 border-slate-700',
          flagBg: 'bg-slate-900',
          title: 'Bandera Negra: Playa Clausurada',
          desc: 'Playa o puesto clausurado por grave estado del mar o contaminación.',
          icon: Info,
        };
    }
  };

  const details = getFlagDetails();
  const IconComponent = details.icon;

  return (
    <div className={`p-3.5 rounded-2xl border backdrop-blur-md flex items-start gap-3 transition-all ${details.color}`}>
      <div className={`w-8 h-8 rounded-xl ${details.flagBg} text-slate-950 flex items-center justify-center shrink-0 shadow-md font-bold mt-0.5`}>
        <IconComponent className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-sm tracking-wide leading-tight">{details.title}</h4>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-900/60 border border-white/10 text-slate-300">
            Oficial
          </span>
        </div>
        <p className="text-xs text-slate-300/90 mt-1 leading-snug">{details.desc}</p>
      </div>
    </div>
  );
};
