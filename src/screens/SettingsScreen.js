import React, { useContext, useState } from 'react';
import {
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserContext } from '../context/UserContext';
import { SKIN_TYPES } from '../utils/sunUtils';
import Header from '../components/Header';

export default function SettingsScreen({ navigation }) {
  const { user, updatePreferences, updateUser } = useContext(UserContext);
  const [selectedSkinType, setSelectedSkinType] = useState(user?.skinType || 2);

  const handleSkinTypeChange = async (skinType) => {
    setSelectedSkinType(skinType);
    await updateUser({ skinType });
  };

  const handleNotificationsChange = (value) => {
    updatePreferences({ notifications: value });
    value && Vibration.vibrate(50);
  };

  const handleSoundChange = (value) => {
    updatePreferences({ sound: value });
    value && Vibration.vibrate(50);
  };

  const handleVibrationChange = (value) => {
    updatePreferences({ vibration: value });
    value && Vibration.vibrate([100, 50, 100]);
  };

  const currentSkinType = SKIN_TYPES.find((s) => s.id === selectedSkinType) || SKIN_TYPES[1];

  return (
    <SafeAreaView style={styles.container}>
      <Header navigation={navigation} />
      <ScrollView style={styles.scrollView}>
        <Text style={styles.title}>Definições</Text>

        {/* Skin Type Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tipo de Pele (Escala Fitzpatrick)</Text>
          <Text style={styles.sectionDescription}>
            Selecione o seu tipo de pele para recomendações mais precisas de proteção solar
          </Text>

          <View style={styles.skinTypeGrid}>
            {SKIN_TYPES.map((skinType) => (
              <TouchableOpacity
                key={skinType.id}
                style={[
                  styles.skinCircle,
                  { backgroundColor: skinType.color },
                  selectedSkinType === skinType.id && styles.skinCircleSelected,
                ]}
                onPress={() => handleSkinTypeChange(skinType.id)}>
                {selectedSkinType === skinType.id && (
                  <Text style={styles.skinCircleCheckmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.skinTypeInfo}>
            <Text style={styles.infoLabel}>Tipo {currentSkinType.id}: {currentSkinType.name}</Text>
            <Text style={styles.infoDescription}>{currentSkinType.description}</Text>
          </View>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferências</Text>

          <View style={styles.preferenceItem}>
            <View>
              <Text style={styles.preferenceLabel}>Notificações de UV</Text>
              <Text style={styles.preferenceDescription}>
                Receba alertas sobre níveis de UV elevados na sua área
              </Text>
            </View>
            <Switch
              value={user?.preferences?.notifications || false}
              onValueChange={handleNotificationsChange}
              trackColor={{ false: '#ccc', true: '#f4a261' }}
              thumbColor={user?.preferences?.notifications ? '#e76f51' : '#f0f0f0'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.preferenceItem}>
            <View>
              <Text style={styles.preferenceLabel}>Som</Text>
              <Text style={styles.preferenceDescription}>
                Ativar som de feedback durante a exposição e alertas
              </Text>
            </View>
            <Switch
              value={user?.preferences?.sound || false}
              onValueChange={handleSoundChange}
              trackColor={{ false: '#ccc', true: '#f4a261' }}
              thumbColor={user?.preferences?.sound ? '#e76f51' : '#f0f0f0'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.preferenceItem}>
            <View>
              <Text style={styles.preferenceLabel}>Vibração</Text>
              <Text style={styles.preferenceDescription}>
                Ativar feedback de vibração para alertas durante a sessão
              </Text>
            </View>
            <Switch
              value={user?.preferences?.vibration || false}
              onValueChange={handleVibrationChange}
              trackColor={{ false: '#ccc', true: '#f4a261' }}
              thumbColor={user?.preferences?.vibration ? '#e76f51' : '#f0f0f0'}
            />
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoSectionTitle}>Informação</Text>
          <Text style={styles.infoText}>
            A escala Fitzpatrick ajuda a determinar o seu tipo de pele e calcular
            o nível de proteção solar de que necessita. Quanto mais claro o seu tipo
            de pele, maior a proteção solar necessária.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginVertical: 10,
    color: '#333',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  sectionDescription: {
    fontSize: 12,
    color: '#999',
    marginBottom: 15,
    lineHeight: 18,
  },
  skinTypeGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  skinCircle: {
    width: '15%',
    aspectRatio: 1,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skinCircleSelected: {
    borderColor: '#333',
    borderWidth: 3,
  },
  skinCircleCheckmark: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  skinTypeInfo: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 10,
  },
  infoLabel: {
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  preferenceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
  },
  preferenceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  preferenceDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  infoSection: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#f9f9f9',
    marginTop: 10,
  },
  infoSectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
});