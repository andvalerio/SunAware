# 🌞 SunAware

Aplicação móvel em React Native para monitorização de exposição solar e prevenção de escaldões.

## Funcionalidades

- 📊 **Índice UV em tempo real** — Dados da Open-Meteo API para qualquer localização
- 📍 **Localização automática** — Mostra o nome da cidade onde te encontras
- 📅 **Previsão UV (7 dias)** — Gráfico de barras com a previsão semanal
- ⏱️ **Sessão de exposição** — Monitoriza o tempo ao sol com contagem decrescente
- 💡 **Sensor de luminosidade** — Usa o sensor real do dispositivo (fallback simulado se indisponível)
- 🔔 **Alertas** — Som real e vibração quando o risco de escaldão aumenta
- 🫳 **Haptic feedback** — Toque leve em todos os botões e navegação
- 👤 **Perfil** — Personaliza o teu tipo de pele (escala Fitzpatrick) e foto
- 🧴 **Recomendações SPF** — Sugestões de proteção solar baseadas no teu tipo de pele e nível UV

## Tecnologias

- React Native 0.85
- TypeScript
- React Navigation (Stack + Bottom Tabs)
- Open-Meteo API (UV index, gratuita, sem chave)
- Nominatim/OpenStreetMap API (localização)
- Módulo nativo Android para sensor de luz
- react-native-sound, react-native-image-picker

## Como correr

```bash
npm install
npx react-native run-android
```

## Gerar APK

```bash
cd android
gradlew assembleRelease
```

O APK estará em `android/app/build/outputs/apk/release/app-release.apk`