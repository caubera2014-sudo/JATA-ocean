import React, { useState, useEffect, useCallback } from 'react';
import { POPULAR_SPOTS } from './data/spots';
import { CoastalSpot, MarineWeather, TidePoint, HourlyForecast, AiSeaReport } from './types';
import { MobileFrame } from './components/MobileFrame';
import { SpotHeader } from './components/SpotHeader';
import { FlagBanner } from './components/FlagBanner';
import { WaveGauge } from './components/WaveGauge';
import { WindGauge } from './components/WindGauge';
import { TideChart } from './components/TideChart';
import { AiReportCard } from './components/AiReportCard';
import { WebcamViewer } from './components/WebcamViewer';
import { MapView } from './components/MapView';
import { FavoritesAlerts } from './components/FavoritesAlerts';
import { HourlyForecastView } from './components/HourlyForecastView';
import { RefreshCw, Radio, Waves, ShieldAlert } from 'lucide-react';

export default function App() {
  const [spots, setSpots] = useState<CoastalSpot[]>(POPULAR_SPOTS);
  const [selectedSpot, setSelectedSpot] = useState<CoastalSpot>(POPULAR_SPOTS[0]);
  const [weather, setWeather] = useState<MarineWeather | null>(null);
  const [tides, setTides] = useState<TidePoint[]>([]);
  const [forecast, setForecast] = useState<HourlyForecast[]>([]);
  const [aiReport, setAiReport] = useState<AiSeaReport | null>(null);

  const [loadingWeather, setLoadingWeather] = useState<boolean>(true);
  const [loadingAiReport, setLoadingAiReport] = useState<boolean>(false);
  const [loadingLocation, setLoadingLocation] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'webcam' | 'forecast' | 'map' | 'favorites'>('dashboard');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('mar_estado_favorites');
      return saved ? JSON.parse(saved) : ['tarifa-los-lances', 'barceloneta-barcelona'];
    } catch {
      return ['tarifa-los-lances', 'barceloneta-barcelona'];
    }
  });

  // Save favorites to localStorage
  const handleToggleFavorite = useCallback((spotId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(spotId);
      const updated = exists ? prev.filter((id) => id !== spotId) : [...prev, spotId];
      localStorage.setItem('mar_estado_favorites', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Fetch AI Report from server
  const fetchAiReport = useCallback(async (spot: CoastalSpot, currentWeatherData: MarineWeather) => {
    setLoadingAiReport(true);
    try {
      const res = await fetch('/api/spot/ai-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spotName: spot.name,
          province: spot.province,
          region: spot.region,
          weather: currentWeatherData,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.report) {
          setAiReport(data.report);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch AI sea report:', err);
    } finally {
      setLoadingAiReport(false);
    }
  }, []);

  // Fetch Weather & Marine Data from server
  const fetchMarineData = useCallback(async (spot: CoastalSpot) => {
    setLoadingWeather(true);
    try {
      const res = await fetch(`/api/marine-weather?lat=${spot.lat}&lng=${spot.lng}`);
      if (res.ok) {
        const data = await res.json();
        setWeather(data.weather);
        setTides(data.tides || []);
        setForecast(data.forecast || []);

        // Trigger AI Sea Report
        if (data.weather) {
          fetchAiReport(spot, data.weather);
        }
      }
    } catch (err) {
      console.error('Error fetching marine weather:', err);
    } finally {
      setLoadingWeather(false);
    }
  }, [fetchAiReport]);

  useEffect(() => {
    fetchMarineData(selectedSpot);
  }, [selectedSpot, fetchMarineData]);

  // Use GPS Geolocation
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('La geolocalización no está soportada por su navegador.');
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLat = pos.coords.latitude;
        const userLng = pos.coords.longitude;

        // Find closest spot or create temporary GPS spot
        let closestSpot = spots[0];
        let minDistance = Infinity;

        spots.forEach((spot) => {
          const dist = Math.hypot(spot.lat - userLat, spot.lng - userLng);
          if (dist < minDistance) {
            minDistance = dist;
            closestSpot = spot;
          }
        });

        setSelectedSpot(closestSpot);
        setLoadingLocation(false);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setLoadingLocation(false);
        alert('No se pudo acceder a tu ubicación actual.');
      }
    );
  };

  const isCurrentFavorite = favorites.includes(selectedSpot.id);

  return (
    <MobileFrame
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      favoritesCount={favorites.length}
    >
      {/* Header with spot selector and GPS */}
      <SpotHeader
        spots={spots}
        selectedSpot={selectedSpot}
        onSelectSpot={(spot) => {
          setSelectedSpot(spot);
        }}
        isFavorite={isCurrentFavorite}
        onToggleFavorite={() => handleToggleFavorite(selectedSpot.id)}
        onUseMyLocation={handleUseMyLocation}
        loadingLocation={loadingLocation}
      />

      {/* TAB 1: DASHBOARD (Estado del Mar en Directo) */}
      {activeTab === 'dashboard' && (
        <div className="space-y-3.5 animate-in fade-in duration-300">
          {loadingWeather ? (
            <div className="py-16 text-center space-y-3 bg-slate-900/60 rounded-2xl border border-slate-800">
              <RefreshCw className="w-8 h-8 text-cyan-400 mx-auto animate-spin" />
              <p className="text-xs text-slate-300 font-medium">Conectando con boyas y sensores de {selectedSpot.name}...</p>
            </div>
          ) : weather ? (
            <>
              {/* Flag Safety Status */}
              <FlagBanner status={weather.flagStatus} spotName={selectedSpot.name} />

              {/* Wave Gauge Card */}
              <WaveGauge weather={weather} />

              {/* Wind & Anemometer Gauge Card */}
              <WindGauge weather={weather} />

              {/* Tide Chart Card */}
              <TideChart tides={tides} weather={weather} />

              {/* AI Sea Intelligence Assessment */}
              <AiReportCard
                report={aiReport}
                loading={loadingAiReport}
                onRefresh={() => fetchAiReport(selectedSpot, weather)}
                spotName={selectedSpot.name}
              />
            </>
          ) : (
            <div className="p-6 text-center text-xs text-slate-400">
              No se pudieron cargar las condiciones en directo. Intente nuevamente.
            </div>
          )}
        </div>
      )}

      {/* TAB 2: WEBCAM (Cámara en Vivo) */}
      {activeTab === 'webcam' && (
        <div className="space-y-3.5 animate-in fade-in duration-300">
          {weather && <WebcamViewer spot={selectedSpot} weather={weather} />}

          {/* Quick Spots Grid for Webcam switching */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-cyan-400" /> Otras Cámaras Costeras
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {spots.map((spot) => (
                <button
                  key={spot.id}
                  onClick={() => setSelectedSpot(spot)}
                  className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all ${
                    spot.id === selectedSpot.id
                      ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <img src={spot.webcamSnapshotUrl} alt={spot.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                  <span className="text-[11px] font-bold truncate leading-snug">{spot.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FORECAST & TIDES (Previsión y Mareas) */}
      {activeTab === 'forecast' && (
        <div className="space-y-3.5 animate-in fade-in duration-300">
          {weather && <TideChart tides={tides} weather={weather} />}
          <HourlyForecastView forecast={forecast} />
        </div>
      )}

      {/* TAB 4: MAP VIEW (Red de Boyas) */}
      {activeTab === 'map' && (
        <div className="space-y-3.5 animate-in fade-in duration-300">
          <MapView
            spots={spots}
            selectedSpot={selectedSpot}
            onSelectSpot={(spot) => setSelectedSpot(spot)}
          />
        </div>
      )}

      {/* TAB 5: FAVORITES & ALERTS */}
      {activeTab === 'favorites' && (
        <div className="space-y-3.5 animate-in fade-in duration-300">
          <FavoritesAlerts
            favorites={favorites}
            spots={spots}
            onToggleFavorite={handleToggleFavorite}
            onSelectSpot={(spot) => {
              setSelectedSpot(spot);
              setActiveTab('dashboard');
            }}
          />
        </div>
      )}
    </MobileFrame>
  );
}
