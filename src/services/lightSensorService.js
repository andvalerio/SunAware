import { NativeModules, DeviceEventEmitter } from 'react-native';

const { LightSensorModule } = NativeModules;

let onDataCallback = null;

// Iniciar sensor de luz real
export const startLightSensor = async () => {
  try {
    if (!LightSensorModule) {
      console.warn('Módulo LightSensorModule não está disponível');
      return false;
    }

    const available = await LightSensorModule.isLightSensorAvailable();
    if (!available) {
      console.warn('Sensor de luz não disponível neste dispositivo');
      return false;
    }

    // Usar DeviceEventEmitter em vez de NativeEventEmitter
    // para evitar warnings de listener missing
    LightSensorModule.startLightSensor();

    return true;
  } catch (error) {
    console.error('Erro ao iniciar sensor de luz:', error);
    return false;
  }
};

// Parar sensor de luz
export const stopLightSensor = () => {
  try {
    if (LightSensorModule) {
      LightSensorModule.stopLightSensor();
    }
    onDataCallback = null;
  } catch (error) {
    console.error('Erro ao parar sensor de luz:', error);
  }
};

// Registar callback para receber dados do sensor
export const onLightSensorData = (callback) => {
  // Remover listener anterior se existir
  if (onDataCallback) {
    DeviceEventEmitter.removeAllListeners('LightSensorData');
  }

  onDataCallback = callback;

  // Listeners persistentes para eventos do módulo nativo
  DeviceEventEmitter.addListener('LightSensorData', (data) => {
    if (onDataCallback && data) {
      onDataCallback(data.lux || 0, data.percentage || 0);
    }
  });
};

// Verificar se sensor está disponível
export const isLightSensorAvailable = async () => {
  try {
    if (!LightSensorModule) return false;
    return await LightSensorModule.isLightSensorAvailable();
  } catch (error) {
    return false;
  }
};

// Limpar listeners (chamar quando o componente é desmontado)
export const cleanupLightSensor = () => {
  DeviceEventEmitter.removeAllListeners('LightSensorData');
  onDataCallback = null;
  try {
    if (LightSensorModule) {
      LightSensorModule.stopLightSensor();
    }
  } catch (e) {
    // ignorar
  }
};