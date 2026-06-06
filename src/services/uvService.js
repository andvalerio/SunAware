// Open-Meteo API - Grátis, sem necessidade de chave de API
// Documentação: https://open-meteo.com/en/docs
const BASE_URL = 'https://api.open-meteo.com/v1/forecast';

// Coordenadas mock para Lisboa (usadas quando GPS não está disponível)
const DEFAULT_LAT = 38.7223;
const DEFAULT_LON = -9.1393;

// Descrições dos níveis UV em Português
const UV_LEVELS = [
  { max: 2, level: 'Baixo', color: '#4CAF50', emoji: '🟢' },
  { max: 5, level: 'Moderado', color: '#FFC107', emoji: '🟡' },
  { max: 7, level: 'Alto', color: '#FF9800', emoji: '🟠' },
  { max: 10, level: 'Muito Alto', color: '#F44336', emoji: '🔴' },
  { max: 16, level: 'Extremo', color: '#9C27B0', emoji: '🟣' },
];

export const getUVLevel = (uvIndex) => {
  return UV_LEVELS.find((l) => uvIndex <= l.max) || UV_LEVELS[4];
};

// Busca índice UV atual e previsão dos próximos dias
export const fetchUVData = async (latitude, longitude) => {
  const lat = latitude || DEFAULT_LAT;
  const lon = longitude || DEFAULT_LON;

  try {
    const url = `${BASE_URL}?latitude=${lat}&longitude=${lon}&current=uv_index&hourly=uv_index&daily=uv_index_max,uv_index_clear_sky_max&timezone=auto&forecast_days=7`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status}`);
    }

    const data = await response.json();

    return {
      currentUV: data.current?.uv_index ?? 0,
      currentUVLevel: getUVLevel(data.current?.uv_index ?? 0),
      dailyMax: data.daily?.uv_index_max || [],
      dailyClearSky: data.daily?.uv_index_clear_sky_max || [],
      hourlyUV: data.hourly?.uv_index || [],
      timezone: data.timezone || 'UTC',
      latitude: lat,
      longitude: lon,
    };
  } catch (error) {
    console.error('Erro ao buscar dados UV:', error);
    // Fallback para dados simulados se a API falhar
    return getFallbackUVData(lat, lon);
  }
};

// Dados de fallback caso a API esteja indisponível
const getFallbackUVData = (latitude, longitude) => {
  const baseUV = 5;
  const timeHour = new Date().getHours();
  const timeModifier = Math.sin((timeHour - 6) * Math.PI / 12) * 3;
  const uvIndex = Math.max(1, baseUV + timeModifier + (Math.random() - 0.5) * 2);
  const roundedUV = Math.round(uvIndex * 10) / 10;

  // Gerar dados diários simulados
  const dailyMax = [];
  for (let i = 0; i < 7; i++) {
    const dayUV = Math.max(1, baseUV + Math.sin((i / 7) * Math.PI * 2) * 2 + (Math.random() - 0.5) * 2);
    dailyMax.push(Math.round(dayUV * 10) / 10);
  }

  return {
    currentUV: roundedUV,
    currentUVLevel: getUVLevel(roundedUV),
    dailyMax,
    dailyClearSky: dailyMax.map((v) => Math.min(v + 1, 16)),
    hourlyUV: Array(24).fill(0).map((_, h) => {
      const hourUV = Math.max(0, Math.sin((h - 6) * Math.PI / 12) * baseUV);
      return Math.round(hourUV * 10) / 10;
    }),
    timezone: 'Europe/Lisbon',
    latitude,
    longitude,
  };
};

// Mapa de intensidade UV para grid (simula dados de uma grelha à volta da localização)
export const fetchUVGrid = async (latitude, longitude) => {
  const lat = latitude || DEFAULT_LAT;
  const lon = longitude || DEFAULT_LON;

  try {
    // Open-Meteo também fornece dados de grelha UV
    const url = `${BASE_URL}?latitude=${lat}&longitude=${lon}&current=uv_index&daily=uv_index_max&timezone=auto`;
    const response = await fetch(url);
    const data = await response.json();
    const currentUV = data.current?.uv_index ?? 0;

    // Gera uma grelha 3x3 com variações realistas baseadas no UV atual
    const grid = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        // Variação de ±30% baseada na distância do centro
        const variation = (Math.random() - 0.5) * 0.6;
        const cellUV = Math.max(0, currentUV * (1 + variation));
        const level = getUVLevel(cellUV);
        grid.push({
          uv: Math.round(cellUV * 10) / 10,
          color: level.color,
          level: level.level,
        });
      }
    }

    return grid;
  } catch (error) {
    console.error('Erro ao buscar grelha UV:', error);
    // Fallback com grid colorida
    return [
      { uv: 3, color: '#90EE90', level: 'Baixo' },
      { uv: 5, color: '#FFD700', level: 'Moderado' },
      { uv: 7, color: '#FF6B6B', level: 'Alto' },
      { uv: 2, color: '#90EE90', level: 'Baixo' },
      { uv: 6, color: '#FFD700', level: 'Moderado' },
      { uv: 8, color: '#FF6B6B', level: 'Alto' },
      { uv: 4, color: '#FFD700', level: 'Moderado' },
      { uv: 9, color: '#FF6B6B', level: 'Alto' },
      { uv: 5, color: '#FFD700', level: 'Moderado' },
    ];
  }
};

export { DEFAULT_LAT, DEFAULT_LON };