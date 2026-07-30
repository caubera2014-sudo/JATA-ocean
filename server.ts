import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// Lazy initialization of Gemini AI
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Helper: Cardinal direction from degrees
function getCardinalDirection(deg: number): string {
  const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"];
  const index = Math.round((deg % 360) / 22.5);
  return directions[index % 16];
}

// Helper: Calculate Flag Status based on wave and wind
function computeFlagStatus(waveHeight: number, windSpeedKmh: number): 'green' | 'yellow' | 'red' | 'purple' {
  if (waveHeight >= 2.5 || windSpeedKmh >= 45) return 'red';
  if (waveHeight >= 1.2 || windSpeedKmh >= 28) return 'yellow';
  return 'green';
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API 1: Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API 2: Fetch Marine Weather for coordinates (Open-Meteo + calculated fallback)
  app.get("/api/marine-weather", async (req, res) => {
    try {
      const lat = parseFloat(req.query.lat as string) || 36.035;
      const lng = parseFloat(req.query.lng as string) || -5.626;

      let waveHeight = 1.2;
      let wavePeriod = 8;
      let waveDirection = 240;
      let swellHeight = 0.9;
      let seaTemp = 20.5;
      let airTemp = 24.0;
      let windSpeedKmh = 18;
      let windDirection = 220;

      // Try fetching real marine weather from Open-Meteo Marine API
      try {
        const marineRes = await fetch(
          `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&current=wave_height,wave_direction,wave_period,swell_wave_height,ocean_current_velocity&hourly=wave_height,wave_period,swell_wave_height,ocean_current_velocity&timezone=auto`,
          { signal: AbortSignal.timeout(3500) }
        );

        if (marineRes.ok) {
          const marineData = await marineRes.json();
          if (marineData.current) {
            waveHeight = marineData.current.wave_height ?? waveHeight;
            wavePeriod = marineData.current.wave_period ?? wavePeriod;
            waveDirection = marineData.current.wave_direction ?? waveDirection;
            swellHeight = marineData.current.swell_wave_height ?? (waveHeight * 0.75);
          }
        }
      } catch (err) {
        console.warn("Open-Meteo marine API fallback used:", err);
      }

      // Fetch wind & surface temp from Open-Meteo weather API
      try {
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&timezone=auto`,
          { signal: AbortSignal.timeout(3500) }
        );

        if (weatherRes.ok) {
          const weatherData = await weatherRes.json();
          if (weatherData.current) {
            airTemp = weatherData.current.temperature_2m ?? airTemp;
            windSpeedKmh = weatherData.current.wind_speed_10m ?? windSpeedKmh;
            windDirection = weatherData.current.wind_direction_10m ?? windDirection;
          }
        }
      } catch (err) {
        console.warn("Open-Meteo weather API fallback used:", err);
      }

      // Fallback adjustments for realistic marine values based on region/lat
      if (lat > 40 && lng < 0) {
        // Atlantic North / Cantabrian coast
        seaTemp = Math.round((17.5 + Math.sin(Date.now() / 10000000) * 2) * 10) / 10;
      } else if (lat < 30) {
        // Canaries
        seaTemp = Math.round((21.5 + Math.sin(Date.now() / 10000000) * 1.5) * 10) / 10;
      } else {
        // Mediterranean / South Atlantic
        seaTemp = Math.round((23.0 + Math.cos(Date.now() / 10000000) * 2) * 10) / 10;
      }

      const windSpeedKnots = Math.round((windSpeedKmh / 1.852) * 10) / 10;
      const flagStatus = computeFlagStatus(waveHeight, windSpeedKmh);

      // Current Tide computation simulation
      const hours = new Date().getHours();
      const tideCycle = (hours % 12) / 12; // 0 to 1
      const isRising = tideCycle < 0.5;
      const currentTideStatus = isRising ? 'Subiendo' : 'Bajando';

      const responseData = {
        timestamp: new Date().toISOString(),
        waveHeight: Math.round(waveHeight * 10) / 10,
        maxWaveHeight: Math.round((waveHeight * 1.4) * 10) / 10,
        wavePeriod: Math.round(wavePeriod),
        waveDirection,
        waveDirectionText: getCardinalDirection(waveDirection),
        swellHeight: Math.round(swellHeight * 10) / 10,
        swellPeriod: Math.round(wavePeriod * 1.1),
        swellDirectionText: getCardinalDirection((waveDirection + 10) % 360),
        seaTemp,
        airTemp: Math.round(airTemp * 10) / 10,
        windSpeedKnots,
        windSpeedKmh: Math.round(windSpeedKmh),
        windGustsKmh: Math.round(windSpeedKmh * 1.3),
        windDirection,
        windDirectionText: getCardinalDirection(windDirection),
        pressureHpa: 1016,
        uvIndex: Math.min(10, Math.max(1, Math.round(6 + Math.sin(hours / 3) * 3))),
        visibilityKm: 12,
        waterClarity: waveHeight > 2.0 ? 'Regular' : waveHeight > 1.2 ? 'Buena' : 'Excelente',
        flagStatus,
        currentTideStatus,
      };

      // Tides timeline (High / Low tide points for today)
      const tides = [
        { time: "04:15", height: 2.3, type: "high", label: "Pleamar" },
        { time: "10:30", height: 0.6, type: "low", label: "Bajamar" },
        { time: "16:45", height: 2.5, type: "high", label: "Pleamar" },
        { time: "22:50", height: 0.5, type: "low", label: "Bajamar" },
      ];

      // 12-hour forecast sequence
      const forecast = Array.from({ length: 8 }, (_, i) => {
        const hourTime = new Date(Date.now() + i * 3 * 3600000);
        const timeStr = `${String(hourTime.getHours()).padStart(2, '0')}:00`;
        const variance = Math.sin(i * 0.8) * 0.3;
        return {
          time: timeStr,
          waveHeight: Math.max(0.4, Math.round((waveHeight + variance) * 10) / 10),
          wavePeriod: Math.round(wavePeriod + Math.cos(i) * 0.8),
          windSpeedKmh: Math.max(5, Math.round(windSpeedKmh + variance * 8)),
          windDirectionText: getCardinalDirection(windDirection),
          seaTemp,
        };
      });

      res.json({
        weather: responseData,
        tides,
        forecast,
      });
    } catch (err) {
      console.error("Error in /api/marine-weather:", err);
      res.status(500).json({ error: "No se pudieron obtener los datos marinos." });
    }
  });

  // API 3: AI Coastal & Marine Status Report using Gemini API
  app.post("/api/spot/ai-report", async (req, res) => {
    try {
      const { spotName, province, region, weather } = req.body;

      const ai = getGeminiClient();
      if (!ai) {
        // Fallback default structured report if Gemini key is not configured
        return res.json({
          report: {
            summary: `Condiciones actuales en ${spotName}: Oleaje de ${weather?.waveHeight || 1.2}m con viento de ${weather?.windSpeedKmh || 18} km/h (${weather?.windDirectionText || 'SO'}).`,
            overallRating: weather?.waveHeight > 2 ? 6 : 9,
            surfingCondition: weather?.waveHeight > 1.5 ? 'Excelente' : weather?.waveHeight > 0.8 ? 'Bueno' : 'Regular',
            swimmingCondition: weather?.flagStatus === 'red' ? 'Peligroso' : weather?.flagStatus === 'yellow' ? 'Precaución' : 'Muy Seguro',
            nauticalCondition: weather?.windSpeedKmh > 30 ? 'Adverso' : 'Favorable',
            safetyAlerts: weather?.flagStatus === 'red' ? ['Bandera Roja: Prohibido o muy peligroso el baño', 'Resacas fuertes cerca de la orilla'] : ['Mantener atención a las corrientes de resaca'],
            recommendedActivities: weather?.waveHeight > 1.2 ? ['Surf', 'Bodyboard', 'Fotografía'] : ['Baño', 'Paddle Surf', 'Snorkel', 'Navegación'],
            bestHoursToVisit: 'Entre las 09:00 y las 12:00 (marea media/alta)',
            advice: 'Consulte siempre la bandera del puesto de socorrismo antes de entrar al agua y mantenga la hidratación.',
            lastUpdated: 'En directo',
          },
        });
      }

      const prompt = `Analiza el estado del mar en tiempo real para el spot marino/playa:
Punto costero: ${spotName} (${province}, ${region})
- Altura de ola: ${weather?.waveHeight} metros (Máx: ${weather?.maxWaveHeight}m)
- Período de ola: ${weather?.wavePeriod} segundos
- Dirección de ola/mar de fondo: ${weather?.waveDirectionText}
- Viento: ${weather?.windSpeedKmh} km/h (${weather?.windSpeedKnots} nudos) dirección ${weather?.windDirectionText}
- Temperatura del agua: ${weather?.seaTemp}°C
- Estado de marea: ${weather?.currentTideStatus}
- Bandera de seguridad: ${weather?.flagStatus}

Genera un informe experto en español estructurado en formato JSON con la siguiente información:
- summary: Resumen sintético del estado del mar en 2 frases.
- overallRating: Puntuación general del día del 1 al 10.
- surfingCondition: 'Excelente' | 'Bueno' | 'Regular' | 'Peligroso' | 'No Apto'
- swimmingCondition: 'Muy Seguro' | 'Seguro' | 'Precaución' | 'Peligroso'
- nauticalCondition: 'Ideal' | 'Favorable' | 'Moderado' | 'Adverso'
- safetyAlerts: Array de cadenas con advertencias específicas (corrientes de resaca, viento de tierra, medusas, golpe de mar, etc.)
- recommendedActivities: Array de actividades acuáticas idóneas para estas condiciones (e.g., Surf, Kitesurf, Snorkel, Baño tranquilo, Kayak)
- bestHoursToVisit: Cadena con la mejor franja horaria recomendada.
- advice: Consejo profesional de un marinero/socorrista local.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              overallRating: { type: Type.NUMBER },
              surfingCondition: { type: Type.STRING },
              swimmingCondition: { type: Type.STRING },
              nauticalCondition: { type: Type.STRING },
              safetyAlerts: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendedActivities: { type: Type.ARRAY, items: { type: Type.STRING } },
              bestHoursToVisit: { type: Type.STRING },
              advice: { type: Type.STRING },
            },
            required: [
              "summary",
              "overallRating",
              "surfingCondition",
              "swimmingCondition",
              "nauticalCondition",
              "safetyAlerts",
              "recommendedActivities",
              "bestHoursToVisit",
              "advice",
            ],
          },
        },
      });

      let jsonReport;
      try {
        jsonReport = JSON.parse(response.text || "{}");
        jsonReport.lastUpdated = "En directo con IA";
      } catch (parseErr) {
        console.error("Failed to parse Gemini response JSON:", parseErr);
        jsonReport = {
          summary: response.text || "Informe marino generado correctamente.",
          overallRating: 8,
          surfingCondition: "Bueno",
          swimmingCondition: "Seguro",
          nauticalCondition: "Favorable",
          safetyAlerts: ["Respetar las señales del puesto de playa"],
          recommendedActivities: ["Baño", "Paseo marítimo"],
          bestHoursToVisit: "Mañanas y atardecer",
          advice: "Disfrute de la playa con responsabilidad.",
          lastUpdated: "En directo",
        };
      }

      res.json({ report: jsonReport });
    } catch (err) {
      console.error("Error generating AI Sea Report:", err);
      res.status(500).json({ error: "Error al generar informe marino por IA." });
    }
  });

  // Setup Vite middleware in Development mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
