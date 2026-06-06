import React, { useContext, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Image,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { UserContext } from '../context/UserContext';
import { SKIN_TYPES, formatDatePT } from '../utils/sunUtils';

export default function ProfileScreen() {
  const { user, updateUser } = useContext(UserContext);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState(user?.name || 'Utilizador');
  const [editAvatar, setEditAvatar] = useState(user?.avatar || 'https://i.pravatar.cc/150?img=default');
  const [uploading, setUploading] = useState(false);

  const handlePickImage = useCallback(() => {
    const options = {
      mediaType: 'photo',
      maxWidth: 400,
      maxHeight: 400,
      quality: 0.8,
      includeBase64: false,
      saveToPhotos: false,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        return;
      }

      if (response.errorCode) {
        Alert.alert(
          'Erro',
          response.errorMessage || 'Não foi possível selecionar a imagem'
        );
        return;
      }

      if (response.assets && response.assets.length > 0) {
        const asset = response.assets[0];
        if (asset.uri) {
          setEditAvatar(asset.uri);
        }
      }
    });
  }, []);

  const handleSaveProfile = () => {
    updateUser({
      name: editName || 'Utilizador',
      avatar: editAvatar || 'https://i.pravatar.cc/150?img=default',
    });
    setEditModalVisible(false);
  };

  const skinType = SKIN_TYPES.find((s) => s.id === user?.skinType) || SKIN_TYPES[1];
  const joinDate = user?.joinDate ? new Date(user.joinDate) : new Date();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Profile Header */}
        <View style={styles.header}>
          <Image
            source={{
              uri: user?.avatar || 'https://i.pravatar.cc/150?img=default',
            }}
            style={styles.avatar}
          />

          <Text style={styles.name}>{user?.name || 'Utilizador'}</Text>
          <Text style={styles.memberSince}>
            Membro desde {formatDatePT(joinDate)}
          </Text>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => {
              setEditName(user?.name || 'Utilizador');
              setEditAvatar(user?.avatar || 'https://i.pravatar.cc/150?img=default');
              setEditModalVisible(true);
            }}>
            <Text style={styles.editButtonText}>Editar Perfil</Text>
          </TouchableOpacity>
        </View>

        {/* Statistics Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Avaliação de Exposição</Text>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Avaliação Geral</Text>
            <Text style={styles.cardValue}>
              {user?.totalHours > 0 ? 'Muito Bom' : 'Sem dados'}
            </Text>
          </View>
        </View>

        {/* Statistics Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <View style={styles.statInnerBox}>
              <Text style={styles.statLabel}>Horas Totais</Text>
              <Text style={styles.statValue}>{Math.round(user?.totalHours || 0)}h</Text>
            </View>
          </View>

          <View style={styles.statBox}>
            <View style={styles.statInnerBox}>
              <Text style={styles.statLabel}>UV Médio</Text>
              <Text style={styles.statValue}>{user?.averageUV || 0}</Text>
            </View>
          </View>

          <View style={styles.statBox}>
            <View style={styles.statInnerBox}>
              <Text style={styles.statLabel}>Streak</Text>
              <Text style={styles.statValue}>{user?.sessionStreak || 0}</Text>
            </View>
          </View>

          <View style={styles.statBox}>
            <View style={styles.statInnerBox}>
              <Text style={styles.statLabel}>Sessões</Text>
              <Text style={styles.statValue}>{user?.sessions?.length || 0}</Text>
            </View>
          </View>
        </View>

        {/* Skin Type Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tipo de Pele</Text>
          <View style={[styles.card, { flexDirection: 'row', alignItems: 'center' }]}>
            <View
              style={[
                styles.skinTypeCircle,
                { backgroundColor: skinType.color },
              ]}>
              <Text style={styles.skinTypeNumber}>{skinType.id}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 16 }}>
              <Text style={styles.skinTypeName}>Tipo {skinType.name}</Text>
              <Text style={styles.skinTypeDescription}>{skinType.description}</Text>
            </View>
          </View>
        </View>

        {/* Edit Profile Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={editModalVisible}
          onRequestClose={() => setEditModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Editar Perfil</Text>

              {/* Avatar Preview e Botão de Selecionar */}
              <TouchableOpacity
                style={styles.avatarPickerContainer}
                onPress={handlePickImage}
                disabled={uploading}>
                <Image
                  source={{ uri: editAvatar }}
                  style={styles.avatarPicker}
                />
                <View style={styles.avatarOverlay}>
                  <Text style={styles.avatarOverlayText}>Alterar Foto</Text>
                </View>
              </TouchableOpacity>
              {uploading && (
                <ActivityIndicator size="small" color="#f4a261" style={{ marginBottom: 10 }} />
              )}

              <Text style={styles.inputLabel}>Nome</Text>
              <TextInput
                style={styles.input}
                placeholder="Seu nome"
                value={editName}
                onChangeText={setEditName}
                placeholderTextColor="#ccc"
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => setEditModalVisible(false)}>
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={handleSaveProfile}>
                  <Text style={styles.saveButtonText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
  header: {
    alignItems: 'center',
    paddingVertical: 30,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  memberSince: {
    fontSize: 12,
    color: '#999',
    marginBottom: 15,
  },
  editButton: {
    backgroundColor: '#f4a261',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 20,
  },
  editButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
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
    marginBottom: 12,
    color: '#333',
  },
  card: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
  },
  cardLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  cardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  statBox: {
    width: '50%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  statInnerBox: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    fontWeight: '600',
    marginBottom: 6,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  skinTypeCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skinTypeNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  skinTypeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  skinTypeDescription: {
    fontSize: 12,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    paddingBottom: 30,
    paddingHorizontal: 16,
    paddingTop: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  avatarPickerContainer: {
    alignSelf: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  avatarPicker: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: 8,
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
  },
  avatarOverlayText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 20,
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#f4a261',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});