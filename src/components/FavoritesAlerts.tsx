import React, { useState } from 'react';
import { CoastalSpot } from '../types';
import { Star, Bell, Check, Plus, Trash2, ShieldCheck, Waves, Wind } from 'lucide-react';

interface FavoritesAlertsProps {
  favorites: string[];
  spots: CoastalSpot[];
  onToggleFavorite: (spotId: string) => void;
  onSelectSpot: (spot: CoastalSpot) => void;
}

export const FavoritesAlerts: React.FC<FavoritesAlertsProps> = ({
  favorites,
  spots,
  onToggleFavorite,
  onSelectSpot,
}) => {
  const [alertWaveMin, setAlertWaveMin] = useState<number>(1.2);
  const [alertGreenFlagOnly, setAlertGreenFlagOnly] = useState<boolean>(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(true);
  const [savedAlertMsg, setSavedAlertMsg] = useState<string | null>(null);

  const favoriteSpots = spots.filter((spot) => favorites.includes(spot.id));

  const handleSaveAlerts = () => {
    setSavedAlertMsg('¡Ajustes de alertas guardados con éxito!');
    setTimeout(() => setSavedAlertMsg(null), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Saved Favorites Section */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Mis Playas Favoritas</h3>
          </div>
          <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded-full">
            {favoriteSpots.length} Guardadas
          </span>
        </div>

        {favoriteSpots.length === 0 ? (
          <div className="py-6 text-center bg-slate-950/50 rounded-xl border border-dashed border-slate-800 p-4">
            <Star className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400 font-medium">Aún no has guardado playas en tus favoritos.</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Toca la estrella en la parte superior para guardar puntos de interés.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {favoriteSpots.map((spot) => (
              <div
                key={spot.id}
                className="bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between hover:border-cyan-500/40 transition-all cursor-pointer group"
                onClick={() => onSelectSpot(spot)}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={spot.webcamSnapshotUrl}
                    alt={spot.name}
                    className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-800"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                      {spot.name}
                    </h4>
                    <p className="text-[10px] text-slate-400">{spot.province}, {spot.region}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/20">
                    Ver Estado
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(spot.id);
                    }}
                    className="p-1.5 text-rose-400 hover:text-rose-300 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notifications & Alert Settings */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Alertas Marítimas y Avisos</h3>
          </div>
          <button
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className={`w-11 h-6 rounded-full transition-colors relative ${notificationsEnabled ? 'bg-cyan-500' : 'bg-slate-800'}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${notificationsEnabled ? 'left-6' : 'left-1'}`} />
          </button>
        </div>

        {notificationsEnabled && (
          <div className="space-y-3 pt-1">
            {/* Wave Threshold Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium flex items-center gap-1">
                  <Waves className="w-3.5 h-3.5 text-cyan-400" /> Aviso por Altura de Oleaje:
                </span>
                <span className="font-bold text-cyan-400">{alertWaveMin.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3.0"
                step="0.1"
                value={alertWaveMin}
                onChange={(e) => setAlertWaveMin(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-950 rounded-lg cursor-pointer h-1.5"
              />
              <p className="text-[10px] text-slate-400">Recibirás un aviso móvil cuando la ola supere este umbral en tus favoritas.</p>
            </div>

            {/* Flag Checkbox */}
            <label className="flex items-center justify-between p-2.5 bg-slate-950/60 rounded-xl border border-slate-800/80 cursor-pointer">
              <span className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Notificar sólo cuando haya Bandera Verde
              </span>
              <input
                type="checkbox"
                checked={alertGreenFlagOnly}
                onChange={(e) => setAlertGreenFlagOnly(e.target.checked)}
                className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
              />
            </label>

            {savedAlertMsg && (
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl font-medium flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-400" />
                {savedAlertMsg}
              </div>
            )}

            <button
              onClick={handleSaveAlerts}
              className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-lg active:scale-98"
            >
              Guardar Configuración de Alertas
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
