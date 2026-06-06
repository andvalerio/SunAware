import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { fetchUVGrid } from '../services/uvService';

export default function UVMap({ latitude, longitude }) {
  const [grid, setGrid] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadGrid = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUVGrid(latitude, longitude);
      setGrid(data);
    } catch (err) {
      setError('Não foi possível carregar os dados UV');
    } finally {
      setLoading(false);
    }
  }, [latitude, longitude]);

  useEffect(() => {
    loadGrid();
  }, [loadGrid]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color="#f4a261" />
        <Text style={styles.loadingText}>A carregar dados UV...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!grid || grid.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.mapTitle}>Mapa de Intensidade UV</Text>
        <Text style={styles.mapSubtitle}>(Grelha 3×3 da sua área)</Text>
      </View>
      <View style={styles.grid}>
        {grid.map((cell, index) => (
          <View key={index} style={[styles.cell, { backgroundColor: cell.color + '80' }]}>
            <Text style={[styles.cellValue, { color: cell.color }]}>{cell.uv}</Text>
            <Text style={[styles.cellLabel, { color: cell.color }]}>{cell.level}</Text>
          </View>
        ))}
      </View>
      {latitude && longitude && (
        <Text style={styles.coordinates}>
          Coordenadas: {latitude.toFixed(2)}°, {longitude.toFixed(2)}°
        </Text>
      )}
      <Text style={styles.disclaimer}>
        Dados UV em tempo real via Open-Meteo
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8f8f8',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#eee',
  },
  labelRow: {
    marginBottom: 12,
  },
  mapTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  mapSubtitle: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cell: {
    width: '31%',
    aspectRatio: 1.2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  cellValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  cellLabel: {
    fontSize: 9,
    fontWeight: '600',
    marginTop: 2,
  },
  coordinates: {
    textAlign: 'center',
    fontSize: 10,
    color: '#aaa',
    marginTop: 10,
  },
  disclaimer: {
    textAlign: 'center',
    fontSize: 9,
    color: '#bbb',
    marginTop: 4,
    fontStyle: 'italic',
  },
  loadingText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
    marginTop: 8,
  },
  errorText: {
    textAlign: 'center',
    color: '#e76f51',
    fontSize: 12,
  },
});