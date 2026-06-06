import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserContext } from '../context/UserContext';
import { calculateRiskLevel, getRiskLevelDetails, getRiskRecommendations, formatDuration, getUVIndexByLocation } from '../utils/sunUtils';
import { getCurrentLocation } from '../services/sensorService';
import { startLightSensor, stopLightSensor, onLightSensorData } from '../services/lightSensorService';
import { playBeepSound, playAlertSound } from '../services/soundService';
import { mediumHaptic, successHaptic, buttonHaptic } from '../services/hapticService';
import Header from '../components/Header';

const SessionScreen = ({ navigation }) => {
  const { user, addSession } = useContext(UserContext);
  const [sessionState, setSessionState] = useState('idle');
  const [countdownValue, setCountdownValue] = useState(10);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [uvIndex, setUvIndex] = useState(0);
  const [lightIntensity, setLightIntensityState] = useState(0);
  const [riskLevel, setRiskLevel] = useState('MODERATE');
  const [sessionData, setSessionData] = useState(null);
  const [location, setLocation] = useState(null);
  const [lightSensorActive, setLightSensorActive] = useState(false);

  const elapsedTimeRef = useRef(0);
  const lightIntensityRef = useRef(0);
  const lightSensorActiveRef = useRef(false);

  // Handle countdown
  useEffect(() => {
    if (sessionState !== 'countdown') return;

    const timer = setInterval(() => {
      setCountdownValue((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setSessionState('active');
          setElapsedTime(0);
          elapsedTimeRef.current = 0;
          // Som real quando a sessão começa
          if (user?.preferences?.sound) {
            playBeepSound();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionState, user?.preferences?.sound]);

  // Handle active session
  useEffect(() => {
    if (sessionState !== 'active') {
      return;
    }

    const initSensor = async () => {
      onLightSensorData((lux, percentage) => {
        lightIntensityRef.current = percentage;
        setLightIntensityState(percentage);
      });
      const started = await startLightSensor();
      setLightSensorActive(started);
      lightSensorActiveRef.current = started;
    };
    initSensor();

    const timer = setInterval(() => {
      setElapsedTime((prev) => {
        const newTime = prev + 1;
        elapsedTimeRef.current = newTime;
        return newTime;
      });

      if (!lightSensorActiveRef.current) {
        setLightIntensityState((prev) => {
          const newVal = prev + (Math.random() - 0.5) * 20;
          return Math.max(0, Math.min(100, newVal));
        });
      }
    }, 1000);

    return () => {
      clearInterval(timer);
      stopLightSensor();
    };
  }, [sessionState]);

  const startCountdown = useCallback(async () => {
    mediumHaptic();
    try {
      const loc = await getCurrentLocation();
      setLocation(loc);
      const uv = await getUVIndexByLocation(loc.latitude, loc.longitude);
      setUvIndex(uv);
      setCountdownValue(10);
      setSessionState('countdown');
      user?.preferences?.vibration && Vibration.vibrate(100);
    } catch (error) {
      console.error('Erro:', error);
    }
  }, [user?.preferences?.vibration]);

  const endSession = useCallback(() => {
    if (sessionState === 'active') {
      mediumHaptic();
      stopLightSensor();
      setLightSensorActive(false);
      lightSensorActiveRef.current = false;

      // Som de alerta ao terminar
      if (user?.preferences?.sound) {
        playAlertSound();
      }

      const session = {
        id: Date.now(),
        date: new Date().toISOString(),
        duration: elapsedTimeRef.current,
        uvIndex: uvIndex,
        lightIntensity: lightIntensity,
        riskLevel: riskLevel,
        location: location,
      };
      setSessionData(session);
      addSession(session);
      setSessionState('summary');
      user?.preferences?.vibration && Vibration.vibrate([100, 200, 100]);
    }
  }, [sessionState, uvIndex, lightIntensity, riskLevel, location, addSession, user?.preferences?.sound, user?.preferences?.vibration]);

  const startNewSession = useCallback(() => {
    buttonHaptic();
    setSessionState('idle');
    setCountdownValue(10);
    setElapsedTime(0);
    elapsedTimeRef.current = 0;
    setLightIntensityState(0);
    setLightSensorActive(false);
    lightSensorActiveRef.current = false;
    stopLightSensor();
  }, []);

  useEffect(() => {
    const intensity = lightSensorActive ? lightIntensityRef.current : lightIntensity;
    const risk = calculateRiskLevel(uvIndex, typeof intensity === 'number' ? intensity : 0);
    setRiskLevel(risk);
  }, [uvIndex, lightIntensity, lightSensorActive]);

  const riskDetails = getRiskLevelDetails(riskLevel);
  const recommendation = getRiskRecommendations(riskLevel, user?.skinType || 2);

  if (sessionState === 'idle') {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} />
        <View style={styles.content}>
          <Text style={styles.title}>Sessão de Exposição Solar</Text>
          <Text style={styles.description}>
            Clique no botão abaixo para iniciar uma nova sessão. Coloque o telemóvel com o ecrã para o sol para medir
            a intensidade de luz através do sensor de luminosidade.
          </Text>
          <TouchableOpacity style={styles.largeButton} onPress={startCountdown}>
            <Text style={styles.largeButtonText}>Começar Sessão</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (sessionState === 'countdown') {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} />
        <View style={styles.content}>
          <Text style={styles.title}>Prepare-se</Text>
          <Text style={styles.countdownText}>{countdownValue}</Text>
          <Text style={styles.description}>
            Coloque o telemóvel com o ecrã virado para o sol para calcular a intensidade de luz
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (sessionState === 'active') {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} />
        <View style={styles.sessionContent}>
          <Text style={styles.sessionLabel}>TEMPO EXPOSTO</Text>
          <Text style={styles.sessionTime}>{formatDuration(elapsedTime)}</Text>

          <View style={styles.row}>
            <View style={styles.box}>
              <Text style={styles.boxLabel}>ÍNDICE UV</Text>
              <Text style={styles.boxValue}>{uvIndex}</Text>
            </View>
            <View style={styles.box}>
              <Text style={styles.boxLabel}>NÍVEL DE RISCO</Text>
              <Text style={[styles.boxValue, { color: riskDetails.color }]}>{riskDetails.pt}</Text>
            </View>
          </View>

          <Text style={styles.intensityLabel}>
            Intensidade de Luz: {Math.round(lightIntensity)}%
            {lightSensorActive ? ' (sensor real)' : ' (simulado)'}
          </Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${lightIntensity}%`, backgroundColor: riskDetails.color }]} />
          </View>

          <View style={styles.recommendationBox}>
            <Text style={styles.recommendationText}>{recommendation}</Text>
          </View>

          <TouchableOpacity style={styles.endButton} onPress={endSession}>
            <Text style={styles.endButtonText}>Terminar Sessão</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (sessionState === 'summary') {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} />
        <View style={styles.content}>
          <Text style={styles.title}>Resumo da Sessão</Text>

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Duração Total</Text>
              <Text style={styles.summaryValue}>{formatDuration(sessionData.duration)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Índice UV</Text>
              <Text style={styles.summaryValue}>{sessionData.uvIndex}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Nível de Risco</Text>
              <Text style={[styles.summaryValue, { color: getRiskLevelDetails(sessionData.riskLevel).color }]}>
                {getRiskLevelDetails(sessionData.riskLevel).pt}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Data/Hora</Text>
              <Text style={styles.summaryValue}>{new Date(sessionData.date).toLocaleString('pt-PT')}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.largeButton} onPress={startNewSession}>
            <Text style={styles.largeButtonText}>Começar Nova Sessão</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  sessionContent: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginVertical: 20,
    lineHeight: 20,
  },
  countdownText: {
    fontSize: 80,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#f4a261',
    marginVertical: 20,
  },
  largeButton: {
    backgroundColor: '#f4a261',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
  },
  largeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sessionLabel: {
    fontWeight: '600',
    fontSize: 12,
    color: '#666',
  },
  sessionTime: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  box: {
    width: '45%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  boxLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
  },
  boxValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  intensityLabel: {
    marginTop: 20,
    fontWeight: '600',
    fontSize: 12,
    color: '#666',
  },
  barTrack: {
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ececec',
    marginVertical: 15,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 10,
  },
  recommendationBox: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 12,
    marginVertical: 15,
  },
  recommendationText: {
    color: '#333',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  endButton: {
    backgroundColor: '#e76f51',
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 20,
  },
  endButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  summaryCard: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 15,
    marginVertical: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  summaryLabel: {
    fontWeight: '600',
    color: '#666',
  },
  summaryValue: {
    fontWeight: 'bold',
    color: '#333',
  },
});

export default SessionScreen;