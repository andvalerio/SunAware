import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const defaultUser = {
    id: '1',
    name: 'Utilizador',
    avatar: 'https://i.pravatar.cc/150?img=default',
    skinType: 2, // Fitzpatrick scale 1-6
    joinDate: new Date().toISOString(),
    totalHours: 0,
    averageUV: 0,
    sessionStreak: 0,
    sessions: [],
    preferences: {
      notifications: true,
      sound: true,
      vibration: false,
    },
  };

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const savedUser = await AsyncStorage.getItem('sunaware_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        setUser(defaultUser);
        await AsyncStorage.setItem('sunaware_user', JSON.stringify(defaultUser));
      }
    } catch (error) {
      console.error('Erro ao carregar utilizador:', error);
      setUser(defaultUser);
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (updates) => {
    try {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      await AsyncStorage.setItem('sunaware_user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Erro ao atualizar utilizador:', error);
    }
  };

  const addSession = async (session) => {
    try {
      const updatedSessions = [session, ...user.sessions].slice(0, 50); // Keep last 50 sessions
      const totalHours = updatedSessions.reduce((sum, s) => sum + (s.duration / 3600), 0);
      const averageUV = updatedSessions.reduce((sum, s) => sum + s.uvIndex, 0) / updatedSessions.length;

      const updatedUser = {
        ...user,
        sessions: updatedSessions,
        totalHours: Math.round(totalHours * 10) / 10,
        averageUV: Math.round(averageUV * 10) / 10,
      };

      setUser(updatedUser);
      await AsyncStorage.setItem('sunaware_user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Erro ao adicionar sessão:', error);
    }
  };

  const updatePreferences = async (preferences) => {
    try {
      const updatedUser = {
        ...user,
        preferences: { ...user.preferences, ...preferences },
      };
      setUser(updatedUser);
      await AsyncStorage.setItem('sunaware_user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Erro ao atualizar preferências:', error);
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        updateUser,
        addSession,
        updatePreferences,
      }}>
      {children}
    </UserContext.Provider>
  );
};
