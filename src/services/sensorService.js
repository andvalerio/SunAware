import Geolocation from 'react-native-geolocation-service';
import { PermissionsAndroid, Platform } from 'react-native';

let lightIntensity = 50; // Mock light sensor value

// Request GPS permissions
export const requestLocationPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Permissão de Localização',
          message: 'SunAware precisa de acesso à sua localização para obter índices UV.',
          buttonNeutral: 'Pergunte-me Depois',
          buttonNegative: 'Cancelar',
          buttonPositive: 'Permitir',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else if (Platform.OS === 'ios') {
      return true; // iOS handles permissions differently
    }
  } catch (error) {
    console.warn('Erro ao pedir permissão de localização:', error);
    return false;
  }
};

// Get current location
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        console.log('Erro ao obter localização:', error);
        // Return default location (Lisbon) if fails
        resolve({
          latitude: 38.7223,
          longitude: -9.1393,
          accuracy: 1000,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      },
    );
  });
};

// Mock light sensor reading (in real app, would use native modules)
export const getLightIntensity = () => {
  // Simulate light sensor with random variation
  return Math.max(0, Math.min(100, lightIntensity + (Math.random() - 0.5) * 10));
};

// Update mock light intensity (used in session to simulate sensor readings)
export const setLightIntensity = (intensity) => {
  lightIntensity = Math.max(0, Math.min(100, intensity));
};

// Watch position for continuous location updates
export const watchPosition = (onUpdate, onError) => {
  return Geolocation.watchPosition(
    (position) => {
      onUpdate({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
      });
    },
    (error) => {
      console.log('Erro ao observar localização:', error);
      onError?.(error);
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 5000,
      distanceFilter: 50, // Only update if moved 50m
    },
  );
};
