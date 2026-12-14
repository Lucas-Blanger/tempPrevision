const LOCAL = { latitude: -27.7249, longitude: -52.622 };

const weatherDescriptions = {
  0: ["Céu limpo", "☀️"],
  1: ["Predominantemente limpo", "🌤️"],
  2: ["Parcialmente nublado", "⛅"],
  3: ["Nublado", "☁️"],
  45: ["Neblina", "🌫️"],
  48: ["Neblina com geada", "🌫️"],
  51: ["Garoa leve", "🌦️"],
  53: ["Garoa moderada", "🌦️"],
  55: ["Garoa intensa", "🌧️"],
  56: ["Garoa congelante leve", "🌧️"],
  57: ["Garoa congelante intensa", "🌧️"],
  61: ["Chuva fraca", "🌦️"],
  63: ["Chuva moderada", "🌧️"],
  65: ["Chuva forte", "🌧️"],
  66: ["Chuva congelante leve", "🌧️"],
  67: ["Chuva congelante forte", "🌧️"],
  71: ["Neve fraca", "🌨️"],
  73: ["Neve moderada", "🌨️"],
  75: ["Neve forte", "❄️"],
  77: ["Grãos de neve", "🌨️"],
  80: ["Pancadas de chuva leves", "🌦️"],
  81: ["Pancadas de chuva moderadas", "🌧️"],
  82: ["Pancadas de chuva fortes", "⛈️"],
  85: ["Pancadas de neve leves", "🌨️"],
  86: ["Pancadas de neve fortes", "❄️"],
  95: ["Trovoada", "⛈️"],
  96: ["Trovoada com granizo leve", "⛈️"],
  99: ["Trovoada com granizo forte", "⛈️"]
};

function describeWeather(code) {
  return weatherDescriptions[code] || ["Condição variável", "🌤️"];
}

function formatDay(dateString, index) {
  if (index === 0) return "Hoje";
  if (index === 1) return "Amanhã";
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" })
    .format(new Date(`${dateString}T12:00:00Z`)).replace(".", "");
}

function renderForecast(daily) {
  const container = document.getElementById("previsao-semanal");
  container.replaceChildren();
  daily.time.forEach((date, index) => {
    const [description, icon] = describeWeather(daily.weather_code[index]);
    const day = document.createElement("article");
    day.className = "day";
    day.setAttribute("aria-label", `${formatDay(date, index)}: ${description}, mínima de ${Math.round(daily.temperature_2m_min[index])} graus, máxima de ${Math.round(daily.temperature_2m_max[index])} graus, ${Math.round(daily.precipitation_probability_max[index] || 0)} por cento de chance de chuva e ${Number(daily.precipitation_sum[index] || 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} milímetros de chuva previstos`);
    const name = document.createElement("span");
    name.className = "day-name";
    name.textContent = formatDay(date, index);
    const weatherIcon = document.createElement("span");
    weatherIcon.className = "day-icon";
    weatherIcon.setAttribute("aria-hidden", "true");
    weatherIcon.textContent = icon;
    const temperature = document.createElement("span");
    temperature.className = "day-temp";
    const maxTemperature = document.createElement("span");
    maxTemperature.textContent = `Máx. ${Math.round(daily.temperature_2m_max[index])}°`;
    const minTemperature = document.createElement("span");
    minTemperature.textContent = `Mín. ${Math.round(daily.temperature_2m_min[index])}°`;
    temperature.append(maxTemperature, minTemperature);
    const rain = document.createElement("span");
    rain.className = "day-rain";
    rain.textContent = `☂ ${Math.round(daily.precipitation_probability_max[index] || 0)}%`;
    const rainfall = document.createElement("span");
    rainfall.className = "day-mm";
    rainfall.textContent = `${Number(daily.precipitation_sum[index] || 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mm`;
    day.append(name, weatherIcon, temperature, rain, rainfall);
    container.append(day);
  });
}

async function loadWeather() {
  const params = new URLSearchParams({
    latitude: LOCAL.latitude,
    longitude: LOCAL.longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum",
    forecast_days: "7",
    timezone: "America/Sao_Paulo",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh"
  });

  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!response.ok) throw new Error("Falha ao consultar a previsão.");
    const data = await response.json();
    const [description, icon] = describeWeather(data.current.weather_code);
    document.getElementById("temperatura").textContent = Math.round(data.current.temperature_2m);
    document.getElementById("icone-atual").textContent = icon;
    document.getElementById("descricao-atual").textContent = description;
    document.getElementById("umidade").textContent = `${data.current.relative_humidity_2m}%`;
    document.getElementById("vento").textContent = `${Math.round(data.current.wind_speed_10m)} km/h`;
    document.getElementById("chuva-hoje").textContent = `${Number(data.daily.precipitation_sum[0]).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mm`;
    document.getElementById("atualizacao").textContent = `Atualizado às ${new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date())}`;
    renderForecast(data.daily);
  } catch (error) {
    document.getElementById("descricao-atual").textContent = "Não foi possível carregar a previsão agora.";
    document.getElementById("previsao-semanal").innerHTML = '<p class="loading">Confira sua conexão e tente novamente em instantes.</p>';
    document.getElementById("atualizacao").textContent = "Previsão temporariamente indisponível";
  }
}

loadWeather();
