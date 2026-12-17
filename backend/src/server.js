import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

const WEATHER_CODES = {
  0: "Céu limpo",
  1: "Predominantemente limpo",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Nevoeiro",
  48: "Nevoeiro com deposição de gelo",
  51: "Garoa fraca",
  53: "Garoa moderada",
  55: "Garoa intensa",
  56: "Garoa congelante fraca",
  57: "Garoa congelante intensa",
  61: "Chuva fraca",
  63: "Chuva moderada",
  65: "Chuva forte",
  66: "Chuva congelante fraca",
  67: "Chuva congelante forte",
  71: "Neve fraca",
  73: "Neve moderada",
  75: "Neve forte",
  77: "Grãos de neve",
  80: "Pancadas de chuva fracas",
  81: "Pancadas de chuva moderadas",
  82: "Pancadas de chuva fortes",
  85: "Pancadas de neve fracas",
  86: "Pancadas de neve fortes",
 };

WEATHER_CODES[95] = "Trovoada";
WEATHER_CODES[96] = "Trovoada com granizo fraco";
WEATHER_CODES[99] = "Trovoada com granizo forte";

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/cidades", async (req, res) => {
  const query = String(req.query.q || "").trim();

  if (query.length < 2) {
    return res.status(400).json({ erro: "Digite pelo menos 2 caracteres para pesquisar." });
  }

  try {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.searchParams.set("name", query);
    url.searchParams.set("count", "8");
    url.searchParams.set("language", "pt");
    url.searchParams.set("format", "json");

    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({ erro: "Não foi possível consultar o serviço de localização." });
    }

    const data = await response.json();
    const cidades = (data.results || []).map((item) => ({
      id: item.id,
      nome: item.name,
      pais: item.country || "País não informado",
      regiao: item.admin1 || "",
      latitude: item.latitude,
      longitude: item.longitude,
      fuso: item.timezone || "auto"
    }));

    return res.json({ resultados: cidades });
  } catch {
    return res.status(502).json({ erro: "Falha de comunicação com a Open-Meteo. Verifique sua internet." });
  }
});

app.get("/api/clima", async (req, res) => {
  const latitude = Number(req.query.latitude);
  const longitude = Number(req.query.longitude);
  const nome = String(req.query.nome || "").trim();
  const pais = String(req.query.pais || "").trim();
  const fuso = String(req.query.fuso || "auto");

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return res.status(400).json({ erro: "Latitude e longitude válidas são obrigatórias." });
  }

  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(latitude));
    url.searchParams.set("longitude", String(longitude));
    url.searchParams.set("current", [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "wind_speed_10m",
      "weather_code"
    ].join(","));
    url.searchParams.set("temperature_unit", "celsius");
    url.searchParams.set("wind_speed_unit", "kmh");
    url.searchParams.set("timezone", fuso);

    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({ erro: "O serviço meteorológico está indisponível no momento." });
    }

    const data = await response.json();
    const current = data.current;

    if (!current) {
      return res.status(502).json({ erro: "A Open-Meteo retornou uma resposta sem dados atuais." });
    }

    return res.json({
      cidade: nome || "Local selecionado",
      pais: pais || "País não informado",
      temperatura: current.temperature_2m,
      sensacao_termica: current.apparent_temperature,
      umidade: current.relative_humidity_2m,
      vento: current.wind_speed_10m,
      condicao: WEATHER_CODES[current.weather_code] || "Condição não identificada",
      codigo_clima: current.weather_code,
      horario: current.time,
      unidade_temperatura: data.current_units?.temperature_2m || "°C",
      unidade_vento: data.current_units?.wind_speed_10m || "km/h"
    });
  } catch {
    return res.status(502).json({ erro: "Falha ao consultar o clima. Verifique sua conexão com a internet." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`API academicWheater disponível em http://localhost:${PORT}`);
});
