import { fetchUVData, getUVLevel } from '../services/uvService';

// Fitzpatrick skin type descriptions
export const SKIN_TYPES = [
  { id: 1, name: 'Tipo I', description: 'Muito clara, queima-se sempre', color: '#FDBCB4' },
  { id: 2, name: 'Tipo II', description: 'Clara, queima-se facilmente', color: '#F8A589' },
  { id: 3, name: 'Tipo III', description: 'Média, queima-se às vezes', color: '#E8996E' },
  { id: 4, name: 'Tipo IV', description: 'Morena, raramente queima-se', color: '#C88353' },
  { id: 5, name: 'Tipo V', description: 'Escura, muito raramente queima-se', color: '#8B6435' },
  { id: 6, name: 'Tipo VI', description: 'Muito escura, não se queima', color: '#5C3D2E' },
];

// UV index risk levels and recommendations
const riskLevels = {
  LOW: { pt: 'Baixo', minUV: 0, maxUV: 2, color: '#4CAF50' },
  MODERATE: { pt: 'Moderado', minUV: 3, maxUV: 5, color: '#FFC107' },
  HIGH: { pt: 'Alto', minUV: 6, maxUV: 7, color: '#FF9800' },
  VERY_HIGH: { pt: 'Muito Alto', minUV: 8, maxUV: 10, color: '#F44336' },
  EXTREME: { pt: 'Extremo', minUV: 11, maxUV: 16, color: '#9C27B0' },
};

// Sun exposure tips in Portuguese
const sunTips = [
  'Use protetor solar com FPS 30 ou superior todos os dias.',
  'Procure sombra entre as 10h e as 16h quando o UV é máximo.',
  'Vista roupas com proteção UV se vai ficar muito tempo ao sol.',
  'Beba muita água e mantenha-se hidratado durante a exposição ao sol.',
  'Use óculos de sol com proteção UV para proteger os seus olhos.',
  'Reaplique protetor solar a cada 2 horas ou após entrar na água.',
  'Chapéus e bonés ajudam a proteger o rosto e o couro cabeludo.',
  'As crianças precisam de proteção solar extra - protetor solar específico para crianças.',
  'Pele molhada queima mais facilmente - aplique protetor após banhos.',
  'Reflexo na areia e água aumenta a exposição UV - aplique mais protetor.',
];

// SPF recommendations by skin type and risk level
const spfRecommendations = {
  1: { LOW: 30, MODERATE: 50, HIGH: 70, VERY_HIGH: 90, EXTREME: 100 },
  2: { LOW: 30, MODERATE: 50, HIGH: 70, VERY_HIGH: 85, EXTREME: 100 },
  3: { LOW: 30, MODERATE: 50, HIGH: 65, VERY_HIGH: 80, EXTREME: 95 },
  4: { LOW: 30, MODERATE: 45, HIGH: 60, VERY_HIGH: 75, EXTREME: 90 },
  5: { LOW: 30, MODERATE: 40, HIGH: 50, VERY_HIGH: 65, EXTREME: 80 },
  6: { LOW: 30, MODERATE: 30, HIGH: 40, VERY_HIGH: 50, EXTREME: 65 },
};

// Calculate risk level based on UV index and light intensity
export const calculateRiskLevel = (uvIndex, lightIntensity) => {
  const combinedRisk = (uvIndex * 0.6 + (lightIntensity / 100) * 0.4);

  if (combinedRisk <= 2) return 'LOW';
  if (combinedRisk <= 5) return 'MODERATE';
  if (combinedRisk <= 7) return 'HIGH';
  if (combinedRisk <= 10) return 'VERY_HIGH';
  return 'EXTREME';
};

// Get risk level details
export const getRiskLevelDetails = (riskLevel) => {
  return riskLevels[riskLevel] || riskLevels.MODERATE;
};

// Get risk level by UV index
export const getRiskLevelByUV = (uvIndex) => {
  if (uvIndex <= 2) return 'LOW';
  if (uvIndex <= 5) return 'MODERATE';
  if (uvIndex <= 7) return 'HIGH';
  if (uvIndex <= 10) return 'VERY_HIGH';
  return 'EXTREME';
};

// Get SPF recommendation
export const getSPFRecommendation = (skinType, riskLevel) => {
  const skin = skinType || 2;
  const level = riskLevel || 'MODERATE';
  return spfRecommendations[skin]?.[level] || 50;
};

// Get daily tip
export const getDailyTip = () => {
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const index = seed % sunTips.length;
  return sunTips[index];
};

// Get UV index by location - NOW USING REAL API
export const getUVIndexByLocation = async (latitude, longitude) => {
  try {
    const data = await fetchUVData(latitude, longitude);
    return data.currentUV;
  } catch (error) {
    console.error('Erro ao obter UV:', error);
    // Fallback case
    const baseUV = 5;
    const timeHour = new Date().getHours();
    const timeModifier = Math.sin((timeHour - 6) * Math.PI / 12) * 3;
    return Math.max(1, Math.round((baseUV + timeModifier) * 10) / 10);
  }
};

// Get risk recommendations
export const getRiskRecommendations = (riskLevel, skinType) => {
  const spf = getSPFRecommendation(skinType, riskLevel);
  const details = getRiskLevelDetails(riskLevel);

  const recommendations = {
    LOW: `Risco ${details.pt}. Use protetor solar FPS ${spf}. Pode aproveitar o sol com segurança.`,
    MODERATE: `Risco ${details.pt}. Use protetor solar FPS ${spf}. Procure sombra durante o meio do dia.`,
    HIGH: `Risco ${details.pt}. Use protetor solar FPS ${spf}. Limite a exposição ao sol, especialmente entre 10h-16h.`,
    VERY_HIGH: `Risco ${details.pt}. Use protetor solar FPS ${spf}. Evite o sol direto e vista proteção adicional.`,
    EXTREME: `Risco ${details.pt}. Use protetor solar FPS ${spf}. Evite o sol - fique em sombra ou dentro de casa.`,
  };

  return recommendations[riskLevel] || recommendations.MODERATE;
};

// Format session duration
export const formatDuration = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
};

// Format date to Portuguese
export const formatDatePT = (date) => {
  const d = new Date(date);
  return d.toLocaleDateString('pt-PT', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};