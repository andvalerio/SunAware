import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';

import { UserProvider } from './src/context/UserContext';
import AppNavigator from './navigation/AppNavigator';
import { usePermissions } from './src/hooks/usePermissions';

enableScreens();

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  usePermissions(); // Request permissions on app start

  return (
    <SafeAreaProvider>
      <UserProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </UserProvider>
    </SafeAreaProvider>
  );
}

export default App;
