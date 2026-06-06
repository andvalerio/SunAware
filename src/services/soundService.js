import Sound from 'react-native-sound';
import { Platform } from 'react-native';

// Enable playback in silence mode (iOS)
Sound.setCategory('Playback');

let beepSound = null;
let isInitialized = false;

// Inicializar o som (carregar uma vez)
const initSound = () => {
  return new Promise((resolve, reject) => {
    if (isInitialized && beepSound) {
      resolve(true);
      return;
    }

    try {
      beepSound = new Sound('beep.wav', Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.log('Erro ao carregar som beep.wav:', error);
          isInitialized = false;
          reject(error);
          return;
        }
        isInitialized = true;
        resolve(true);
      });
    } catch (e) {
      console.log('Erro ao criar Sound object:', e);
      reject(e);
    }
  });
};

// Tocar beep (se o som estiver carregado)
export const playBeepSound = async () => {
  try {
    await initSound();
    if (beepSound) {
      beepSound.stop(() => {
        beepSound.play((success) => {
          if (!success) {
            console.log('Erro ao reproduzir beep');
          }
          beepSound.reset();
        });
      });
    }
  } catch (error) {
    console.log('Não foi possível tocar beep:', error);
  }
};

// Tocar som de alerta (sequência de 3 beeps)
export const playAlertSound = async () => {
  try {
    await initSound();
    if (beepSound) {
      // Tocar 3 beeps em sequência
      const playSequence = (count) => {
        if (count <= 0) return;
        beepSound.stop(() => {
          beepSound.play((success) => {
            if (success) {
              beepSound.reset();
              setTimeout(() => playSequence(count - 1), 200);
            }
          });
        });
      };
      playSequence(3);
    }
  } catch (error) {
    console.log('Não foi possível tocar alerta:', error);
  }
};

// Libertar recursos
export const releaseSound = () => {
  if (beepSound) {
    beepSound.release();
    beepSound = null;
    isInitialized = false;
  }
};