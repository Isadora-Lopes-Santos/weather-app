document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("weatherForm");
  const cityInput = document.getElementById("cityInput");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    getWeather(cityInput.value);
  });
});

function normalizeKey(value) {
  return encodeURIComponent(
    value
      .normalize("NFC")
      .trim()
      .toLowerCase()
  );
}

// Converte weatherCode em emoji + descrição
function getWeatherEmoji(weatherCode) {
  const code = Number(weatherCode);
  if (isNaN(code)) return "⁉️ Clima indefinido";

  if (code === 0) return "☀️ Ensolarado";
  if ([1, 2].includes(code)) return "🌤️ Parcialmente ensolarado";
  if (code === 3) return "☁️ Nublado";
  if ([45, 48].includes(code)) return "😶‍🌫️ Neblina";
  if ([51, 53, 55].includes(code)) return "🌦️ Chuvisco";
  if ([61, 63, 65].includes(code)) return "🌧️ Chuva";
  if ([66, 67].includes(code)) return "🌧️❄️ Chuva congelante";
  if ([71, 73, 75].includes(code)) return "🌨️☃️ Neve";
  if ([80, 81, 82].includes(code)) return "🥊🌦️ Pancadas de chuva";
  if (code === 95) return "🌩️ Tempestade";
  if ([96, 99].includes(code)) return "⛈️❄️ Tempestade com granizo";

  return "⁉️ Clima indefinido";
}

// Mapeia temperatura (°C) para um emoji/descritivo que "representa a sensação"
function getEmojiByTemperature(tempC) {
  const t = Number(tempC);
  if (isNaN(t)) return "⁉️ Sensação indefinida";

  if (t >= 30) return "Muito quente 🥵";
  if (t >= 25) return "Quente 🫠";
  if (t >= 18) return "Ameno 😊";
  if (t >= 12) return "Fresco 😮‍💨";
  if (t >= 5)  return "Frio 😬";
  if (t >= 0)  return "Muito frio 🥶";
  return "❄️ Congelante";
}

async function getCoordsForCity(city) {
  const safeCity = city.normalize("NFC").trim();
  const key = "geo:" + normalizeKey(safeCity);

  return window.cachedFetch(
    key,
    async () => {
      const url =
        "https://geocoding-api.open-meteo.com/v1/search" +
        "?name=" + encodeURIComponent(safeCity) +
        "&count=1&language=pt";

      const res = await fetch(url);
      if (!res.ok) throw new Error("❗Erro ao buscar localização.");

      const data = await res.json();
      if (!data.results || data.results.length === 0) {
        throw new Error("Cidade não encontrada.");
      }

      const r = data.results[0];
      return {
        latitude: r.latitude,
        longitude: r.longitude,
        name: r.name,
        country: r.country
      };
    },
    { ttlMs: 60 * 60 * 1000, storage: localStorage }
  );
}

async function getWeatherByCoords(latitude, longitude) {
  const key =
    "weather:" +
    Number(latitude).toFixed(4) +
    "," +
    Number(longitude).toFixed(4);

  return window.cachedFetch(
    key,
    async () => {
      const url =
        "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + encodeURIComponent(latitude) +
        "&longitude=" + encodeURIComponent(longitude) +
        "&current_weather=true" +
        "&timezone=auto";

      const res = await fetch(url);
      if (!res.ok) throw new Error("❗Erro ao buscar dados meteorológicos.");

      const data = await res.json();

      // Uso o campo correto retornado pela API: current_weather
      if (!data.current_weather || data.current_weather.temperature === undefined) {
        throw new Error(" 🚫 Dados meteorológicos indisponíveis.");
      }

      return {
        temperature: Number(data.current_weather.temperature),
        weatherCode: Number(data.current_weather.weathercode),
      };
    },
    { ttlMs: 60 * 60 * 1000, storage: localStorage }
  );
}

async function getWeather(city) {
    const resultDiv = document.getElementById("result");
    const errorDiv = document.getElementById("error");
    const cityNameP = document.getElementById("cityName");
    const tempP = document.getElementById("temperature");

    // Reset UI
    resultDiv.classList.add("hidden");
    errorDiv.classList.add("hidden");
    errorDiv.textContent = "";
    cityNameP.textContent = "";
    tempP.textContent = "";

    if (!city || city.trim() === "") {
      errorDiv.textContent = "⚠️ Por favor, informe o nome da cidade!";
      errorDiv.classList.remove("hidden");
      return;
    }

    try {
      const coords = await getCoordsForCity(city);
      const weather = await getWeatherByCoords(
        coords.latitude,
        coords.longitude
      );

      // Garante que weatherCode e temperature estão em tipo numérico
      const climateText = getWeatherEmoji(weather.weatherCode);
      const thermalSensation = getEmojiByTemperature(weather.temperature);

      cityNameP.textContent = `📍 ${coords.name} (${coords.country})`;
      tempP.textContent =
        `🌡️ Temperatura atual: ${weather.temperature.toFixed(1)}°C • ${climateText}
         Sensação térmica: ${thermalSensation}`;

      resultDiv.classList.remove("hidden");
    } catch (err) {
      console.error(err);
      if (errorDiv) {
        errorDiv.textContent = `🚨 ${err.message || "Erro inesperado."}`;
        errorDiv.classList.remove("hidden");
      }
    }
}