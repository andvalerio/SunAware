import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserContext } from '../context/UserContext';
import { fetchUVData } from '../services/uvService';
import { getLocationName } from '../services/geocodingService';
import { getDailyTip, formatDuration, formatDatePT, getRiskLevelByUV, getRiskLevelDetails } from '../utils/sunUtils';
import { getCurrentLocation } from '../services/sensorService';
import Header from '../components/Header';

export default function HomeScreen({ navigation }) {
  const { user } = useContext(UserContext);
  const [uvData, setUvData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [dailyTip, setDailyTip] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const loc = await getCurrentLocation();
      setLocation(loc);

      // Buscar nome da localização e dados UV em paralelo
      const [name, data] = await Promise.all([
        getLocationName(loc.latitude, loc.longitude),
        fetchUVData(loc.latitude, loc.longitude),
      ]);

      setLocationName(name);
      setUvData(data);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    setDailyTip(getDailyTip());
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setDailyTip(getDailyTip());
    setRefreshing(false);
  };

  const riskLevel = uvData ? getRiskLevelByUV(uvData.currentUV) : 'MODERATE';
  const riskDetails = getRiskLevelDetails(riskLevel);
  const recentSessions = user?.sessions?.slice(0, 3) || [];

  // Nomes dos dias da semana em Português
  const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const getDayName = (index) => {
    const today = new Date().getDay();
    return dayNames[(today + index) % 7];
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header navigation={navigation} />
      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <Text style={styles.title}>NÍVEL DE UV NA SUA ÁREA</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#f4a261" style={styles.loader} />
        ) : (
          <>
            {/* Card UV Atual */}
            <View style={[styles.card, { backgroundColor: riskDetails.color + '20' }]}>
              <Text style={styles.cardLabel}>ÍNDICE ATUAL</Text>
              <Text style={[styles.uv, { color: riskDetails.color }]}>{uvData?.currentUV ?? '--'}</Text>
              <Text style={[styles.cardLabel, { color: riskDetails.color, fontSize: 14 }]}>{riskDetails.pt}</Text>
              {locationName ? (
                <Text style={styles.locationName}>📍 {locationName}</Text>
              ) : location ? (
                <Text style={styles.locationCoords}>
                  {location.latitude.toFixed(2)}°, {location.longitude.toFixed(2)}°
                </Text>
              ) : null}
              <Text style={styles.apiSource}>Open-Meteo API</Text>
            </View>

            {/* Previsão Semanal */}
            {uvData?.dailyMax && uvData.dailyMax.length > 0 && (
              <>
                <Text style={styles.section}>PREVISÃO UV (7 DIAS)</Text>
                <View style={styles.forecastContainer}>
                  {uvData.dailyMax.map((uv, index) => {
                    const level = getRiskLevelByUV(uv);
                    const details = getRiskLevelDetails(level);
                    return (
                      <View key={index} style={styles.forecastDay}>
                        <Text style={styles.forecastDayName}>{getDayName(index)}</Text>
                        <View style={[styles.forecastBar, { backgroundColor: details.color + '30' }]}>
                          <View
                            style={[
                              styles.forecastFill,
                              {
                                height: `${Math.min(100, (uv / 12) * 100)}%`,
                                backgroundColor: details.color,
                              },
                            ]}
                          />
                        </View>
                        <Text style={[styles.forecastUV, { color: details.color }]}>{uv.toFixed(1)}</Text>
                      </View>
                    );
                  })}
                </View>
              </>
            )}

            {/* Histórico de Sessões */}
            <Text style={styles.section}>HISTÓRICO DE SESSÕES</Text>
            {recentSessions.length > 0 ? (
              recentSessions.map((session, index) => (
                <View key={index} style={styles.historyCard}>
                  <View style={styles.historyRow}>
                    <Text style={styles.historyLabel}>Data</Text>
                    <Text>{formatDatePT(session.date)}</Text>
                  </View>
                  <View style={styles.historyRow}>
                    <Text style={styles.historyLabel}>Duração</Text>
                    <Text>{formatDuration(session.duration)}</Text>
                  </View>
                  <View style={styles.historyRow}>
                    <Text style={styles.historyLabel}>Índice UV</Text>
                    <Text>{session.uvIndex}</Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.noData}>Sem histórico de sessões ainda</Text>
            )}

            {/* Dica do Dia */}
            <View style={styles.tip}>
              <Text style={styles.tipTitle}>💡 Dica do Dia</Text>
              <Text style={styles.tipText}>{dailyTip}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginVertical: 10,
    color: '#333',
  },
  card: {
    padding: 20,
    borderRadius: 20,
    marginHorizontal: 16,
    marginVertical: 15,
    alignItems: 'center',
  },
  cardLabel: {
    fontWeight: '600',
    fontSize: 12,
    color: '#666',
  },
  uv: {
    fontSize: 50,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  locationName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#555',
    marginTop: 8,
  },
  locationCoords: {
    fontSize: 11,
    color: '#999',
    marginTop: 8,
  },
  apiSource: {
    fontSize: 9,
    color: '#bbb',
    marginTop: 4,
    fontStyle: 'italic',
  },
  section: {
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 20,
    fontSize: 14,
    color: '#333',
  },
  forecastContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 10,
    paddingHorizontal: 8,
    backgroundColor: '#f9f9f9',
    borderRadius: 16,
    paddingVertical: 16,
  },
  forecastDay: {
    alignItems: 'center',
    flex: 1,
  },
  forecastDayName: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  forecastBar: {
    width: 20,
    height: 80,
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 6,
  },
  forecastFill: {
    width: '100%',
    borderRadius: 10,
  },
  forecastUV: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  historyCard: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  historyLabel: {
    fontWeight: '600',
    color: '#666',
  },
  noData: {
    textAlign: 'center',
    color: '#999',
    paddingVertical: 15,
    marginHorizontal: 16,
  },
  tip: {
    backgroundColor: '#f4a261',
    padding: 16,
    borderRadius: 15,
    marginHorizontal: 16,
    marginVertical: 20,
  },
  tipTitle: {
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 8,
    color: '#1f1f1f',
  },
  tipText: {
    color: '#1f1f1f',
    lineHeight: 20,
    fontSize: 13,
  },
  loader: {
    marginVertical: 30,
  },
});