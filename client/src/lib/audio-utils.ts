export class AudioUtils {
  static async convertToWav(audioBlob: Blob): Promise<Blob> {
    // Convert audio blob to WAV format for better compatibility
    const arrayBuffer = await audioBlob.arrayBuffer();
    const audioContext = new AudioContext();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    
    const wav = this.audioBufferToWav(audioBuffer);
    return new Blob([wav], { type: 'audio/wav' });
  }

  static audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1; // PCM format
    const bitDepth = 16;

    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;

    const buffer32 = new Float32Array(buffer.length * numChannels);
    
    // Interleave channels
    for (let i = 0; i < buffer.length; i++) {
      for (let channel = 0; channel < numChannels; channel++) {
        const sample = buffer.getChannelData(channel)[i];
        buffer32[i * numChannels + channel] = sample;
      }
    }

    const buffer16 = new Int16Array(buffer32.length);
    for (let i = 0; i < buffer32.length; i++) {
      const sample = Math.max(-1, Math.min(1, buffer32[i]));
      buffer16[i] = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
    }

    const wavBuffer = new ArrayBuffer(44 + buffer16.length * 2);
    const view = new DataView(wavBuffer);

    // WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + buffer16.length * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    writeString(36, 'data');
    view.setUint32(40, buffer16.length * 2, true);

    const dataView = new Int16Array(wavBuffer, 44);
    dataView.set(buffer16);

    return wavBuffer;
  }

  static calculateVolume(audioBuffer: AudioBuffer): number {
    let sum = 0;
    let sampleCount = 0;

    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
      const channelData = audioBuffer.getChannelData(channel);
      for (let i = 0; i < channelData.length; i++) {
        sum += Math.abs(channelData[i]);
        sampleCount++;
      }
    }

    return sampleCount > 0 ? (sum / sampleCount) * 100 : 0;
  }

  static detectSilence(audioBuffer: AudioBuffer, threshold = 0.01): boolean {
    let maxAmplitude = 0;

    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
      const channelData = audioBuffer.getChannelData(channel);
      for (let i = 0; i < channelData.length; i++) {
        maxAmplitude = Math.max(maxAmplitude, Math.abs(channelData[i]));
      }
    }

    return maxAmplitude < threshold;
  }
}
