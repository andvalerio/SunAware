const fs = require('fs');
const sampleRate = 44100;
const duration = 0.3; // 300ms
const frequency = 880; // A5 note
const numSamples = Math.floor(sampleRate * duration);
const buffer = Buffer.alloc(44 + numSamples * 2);

// WAV Header
buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + numSamples * 2, 4);
buffer.write('WAVE', 8);
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16);
buffer.writeUInt16LE(1, 20); // PCM
buffer.writeUInt16LE(1, 22); // Mono
buffer.writeUInt32LE(sampleRate, 24);
buffer.writeUInt32LE(sampleRate * 2, 28);
buffer.writeUInt16LE(2, 32);
buffer.writeUInt16LE(16, 34);
buffer.write('data', 36);
buffer.writeUInt32LE(numSamples * 2, 40);

// Generate beep tone
for (let i = 0; i < numSamples; i++) {
  const t = i / sampleRate;
  // Sine wave with envelope (fade in/out to avoid click)
  let envelope = 1;
  const fadeIn = 0.01;
  const fadeOut = 0.05;
  if (t < fadeIn) envelope = t / fadeIn;
  if (t > duration - fadeOut) envelope = (duration - t) / fadeOut;
  
  const sample = Math.sin(2 * Math.PI * frequency * t) * 0.8 * envelope;
  const intSample = Math.floor(Math.max(-1, Math.min(1, sample)) * 32767);
  buffer.writeInt16LE(intSample, 44 + i * 2);
}

const outputPath = 'android/app/src/main/res/raw/beep.wav';
fs.writeFileSync(outputPath, buffer);
console.log('Som beep.wav criado em:', outputPath);