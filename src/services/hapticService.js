import { Vibration, Platform } from 'react-native';

// Durações dos diferentes tipos de feedback
const HAPTIC = {
  LIGHT: Platform.OS === 'android' ? 20 : 10,    // Toque muito leve
  MEDIUM: 40,                                      // Toque médio
  HEAVY: 80,                                       // Toque forte
  NAVIGATION: Platform.OS === 'android' ? 15 : 8, // Botões de navegação
  BUTTON: Platform.OS === 'android' ? 25 : 12,    // Botões normais
};

// Feedback leve (botões normais, toggles, etc)
export const lightHaptic = () => {
  Vibration.vibrate(HAPTIC.LIGHT);
};

// Feedback médio (iniciar/terminar sessão, etc)
export const mediumHaptic = () => {
  Vibration.vibrate(HAPTIC.MEDIUM);
};

// Feedback forte (ações importantes)
export const heavyHaptic = () => {
  Vibration.vibrate(HAPTIC.HEAVY);
};

// Feedback para navegação entre tabs
export const navigationHaptic = () => {
  Vibration.vibrate(HAPTIC.NAVIGATION);
};

// Feedback para clique em botão
export const buttonHaptic = () => {
  Vibration.vibrate(HAPTIC.BUTTON);
};

// Feedback personalizado (padrão)
export const patternHaptic = (pattern) => {
  Vibration.vibrate(pattern);
};

// Feedback de sucesso (toque duplo rápido)
export const successHaptic = () => {
  Vibration.vibrate([20, 30, 20]);
};

// Feedback de erro (toque longo)
export const errorHaptic = () => {
  Vibration.vibrate([100, 50, 100]);
};