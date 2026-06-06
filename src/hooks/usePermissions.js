import { useEffect } from 'react';
import { PermissionsAndroid, Platform, Alert } from 'react-native';

export const usePermissions = () => {
  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS !== 'android') return;

    try {
      // Request location permissions
      const locationGranted = await PermissionsAndroid.requestMultiple(
        [
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        ],
        {
          title: 'Permissão de Localização',
          message: 'SunAware precisa da sua localização para fornecer dados UV precisos na sua área.',
          buttonNeutral: 'Pergunte-me depois',
          buttonNegative: 'Cancelar',
          buttonPositive: 'OK',
        }
      );

      // Request notification permission (Android 13+)
      if (Platform.Version >= 33) {
        await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          {
            title: 'Permissão de Notificações',
            message: 'SunAware gostaria de enviar-lhe alertas de UV elevado.',
            buttonNeutral: 'Pergunte-me depois',
            buttonNegative: 'Cancelar',
            buttonPositive: 'OK',
          }
        );
      }

      console.log('Permissões solicitadas');
    } catch (error) {
      console.warn('Erro ao solicitar permissões:', error);
    }
  };
};
