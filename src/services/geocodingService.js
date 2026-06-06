// API Nominatim (OpenStreetMap) - Grátis, fiável, sem necessidade de chave
// Documentação: https://nominatim.org/release-docs/develop/api/Reverse/
// NOTA: Máx 1 request/segundo (política de utilização justa)
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';

// Cache de localizações
const locationCache = {};

// Cidades portuguesas conhecidas (fallback rápido)
const KNOWN_LOCATIONS = {
  '38.72,-9.14': 'Lisboa, Portugal',
  '38.72,-9.13': 'Lisboa, Portugal',
  '38.71,-9.14': 'Lisboa, Portugal',
  '38.70,-9.14': 'Lisboa, Portugal',
  '38.73,-9.15': 'Lisboa, Portugal',
  '41.16,-8.62': 'Porto, Portugal',
  '38.57,-9.00': 'Setúbal, Portugal',
  '38.53,-9.00': 'Setúbal, Portugal',
  '40.64,-8.65': 'Aveiro, Portugal',
  '37.02,-7.93': 'Faro, Portugal',
  '39.46,-8.79': 'Santarém, Portugal',
  '38.44,-8.99': 'Alcochete, Portugal',
  '38.77,-9.09': 'Loures, Portugal',
  '38.87,-9.34': 'Sintra, Portugal',
  '38.66,-9.16': 'Almada, Portugal',
  '38.68,-9.32': 'Cascais, Portugal',
  '38.79,-9.39': 'Colares, Portugal',
  '38.84,-9.02': 'Sacavém, Portugal',
  '38.62,-9.10': 'Barreiro, Portugal',
  '32.65,-16.91': 'Funchal, Portugal',
  '37.74,-25.68': 'Ponta Delgada, Portugal',
  '41.55,-8.43': 'Braga, Portugal',
  '40.21,-8.43': 'Coimbra, Portugal',
  '38.43,-8.90': 'Setúbal, Portugal',
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const getLocationName = async (latitude, longitude) => {
  const cacheKey = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;

  // Verificar cache
  if (locationCache[cacheKey]) {
    return locationCache[cacheKey];
  }

  // Verificar localizações conhecidas (instantâneo)
  if (KNOWN_LOCATIONS[cacheKey]) {
    locationCache[cacheKey] = KNOWN_LOCATIONS[cacheKey];
    return KNOWN_LOCATIONS[cacheKey];
  }

  try {
    // API Nominatim - gratuita e fiável
    // User-Agent é obrigatório pela política da API
    const url = `${NOMINATIM_URL}?lat=${latitude}&lon=${longitude}&format=json&accept-language=pt`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'SunAwareApp/1.0 (contact@sunaware.app)',
        'Accept': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      
      // Extrair cidade e país da resposta
      const address = data.address || {};
      
      // Ordem de preferência para a cidade
      const city = address.city 
        || address.town 
        || address.village 
        || address.municipality 
        || address.county 
        || '';
      
      const country = address.country || '';
      
      let locationName = '';
      if (city && country) {
        locationName = `${city}, ${country}`;
      } else if (city) {
        locationName = city;
      } else if (country) {
        locationName = country;
      } else {
        locationName = data.display_name?.split(',')?.slice(0, 2)?.join(',')?.trim() || 'Localização atual';
      }
      
      locationCache[cacheKey] = locationName;
      return locationName;
    }
  } catch (error) {
    console.log('Nominatim API falhou:', error.message);
  }

  // Fallback: tentar extrair do fuso horário
  try {
    // Intl.DateTimeFormat está disponível no JavaScriptCore
    // Mas pode não funcionar em alguns dispositivos
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone && timezone.includes('/')) {
      const parts = timezone.split('/');
      // Ex: "Europe/Lisbon" -> "Lisbon"
      const city = parts[parts.length - 1].replace(/_/g, ' ');
      const region = parts[0];
      const name = `${city}, ${region}`;
      locationCache[cacheKey] = name;
      return name;
    }
  } catch (e) {
    // ignorar
  }

  // Último recurso
  const fallback = 'Localização atual';
  locationCache[cacheKey] = fallback;
  return fallback;
};

export const clearLocationCache = () => {
  Object.keys(locationCache).forEach((key) => delete locationCache[key]);
};