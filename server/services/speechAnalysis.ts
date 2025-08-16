import { analyzeSpeechEnergy, analyzeTopicCoherence, analyzeWordIntegration } from './openai';

export interface AudioProcessingResult {
  transcript: string;
  duration: number;
  volume: number;
  hasSpeech: boolean;
  silenceDuration: number;
}

export interface Game1Analysis {
  responseRate: number;
  averageResponseTime: number;
  totalPrompts: number;
  completedPrompts: number;
  energyScore: number;
  confidenceScore: number;
}

export interface Game2Analysis {
  energyTransitions: number;
  successfulTransitions: number;
  energyRange: number[];
  averageResponseTime: number;
  topicMaintenance: number;
}

export interface Game3Analysis {
  wordsIntegrated: number;
  totalWords: number;
  topicCoherence: number;
  integrationQuality: number;
  averageIntegrationTime: number;
}

export class SpeechAnalysisService {
  async processAudioChunk(audioData: Buffer): Promise<AudioProcessingResult> {
    // Simulate audio processing - in a real implementation, this would:
    // 1. Convert audio to appropriate format
    // 2. Use speech-to-text service (OpenAI Whisper API)
    // 3. Analyze audio properties (volume, silence detection)
    
    const transcript = ""; // Would be actual transcription
    const duration = 1.0; // seconds
    const volume = Math.random() * 100; // 0-100 scale
    const hasSpeech = volume > 20;
    const silenceDuration = hasSpeech ? 0 : 1.0;

    return {
      transcript,
      duration,
      volume,
      hasSpeech,
      silenceDuration
    };
  }

  async analyzeGame1Performance(responses: any[]): Promise<Game1Analysis> {
    const totalPrompts = responses.length;
    const completedPrompts = responses.filter(r => r.wasSpoken).length;
    const responseRate = totalPrompts > 0 ? completedPrompts / totalPrompts : 0;
    
    const responseTimes = responses
      .filter(r => r.responseTime && r.responseTime > 0)
      .map(r => r.responseTime);
    const averageResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length 
      : 2.5; // Default reasonable response time

    // Analyze speech energy and confidence from transcripts
    const transcripts = responses
      .filter(r => r.responseText && r.responseText.trim())
      .map(r => r.responseText)
      .join(' ');

    let energyScore = 5;
    let confidenceScore = 0.7;

    if (transcripts && transcripts.length > 10) {
      try {
        const analysis = await analyzeSpeechEnergy(transcripts);
        energyScore = analysis.energy;
        confidenceScore = analysis.confidence;
      } catch (error) {
        console.error('Error analyzing speech:', error);
        // Provide smart fallbacks based on performance metrics
        energyScore = this.estimateEnergyFromMetrics(responseRate, averageResponseTime);
        confidenceScore = this.estimateConfidenceFromMetrics(responseRate, averageResponseTime);
      }
    } else {
      // Estimate scores based on performance when no transcript available
      energyScore = this.estimateEnergyFromMetrics(responseRate, averageResponseTime);
      confidenceScore = this.estimateConfidenceFromMetrics(responseRate, averageResponseTime);
    }

    return {
      responseRate,
      averageResponseTime,
      totalPrompts,
      completedPrompts,
      energyScore,
      confidenceScore
    };
  }

  async analyzeGame2Performance(responses: any[], energyChanges: any[] = []): Promise<Game2Analysis> {
    const energyTransitions = energyChanges?.length || 0;
    const successfulTransitions = responses.filter(r => r.energyLevel && r.energyLevel > 0).length;
    const energyRange = responses
      .filter(r => r.energyLevel && r.energyLevel > 0)
      .map(r => r.energyLevel);
    
    const responseTimes = responses
      .filter(r => r.responseTime && r.responseTime > 0)
      .map(r => r.responseTime);
    const averageResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length 
      : 1.5; // Default for energy game

    // Analyze topic maintenance from transcripts
    const transcripts = responses
      .filter(r => r.responseText && r.responseText.trim())
      .map(r => r.responseText)
      .join(' ');

    let topicMaintenance = 0.8;
    
    if (transcripts && transcripts.length > 20) {
      try {
        // Could analyze topic coherence here if we had the main topic
        // For now, estimate based on response consistency
        topicMaintenance = Math.min(0.95, 0.6 + (successfulTransitions / Math.max(1, energyTransitions)) * 0.4);
      } catch (error) {
        console.error('Error analyzing topic maintenance:', error);
      }
    } else {
      // Estimate based on performance metrics
      topicMaintenance = Math.min(0.9, 0.5 + (successfulTransitions / Math.max(1, responses.length)) * 0.4);
    }
    
    return {
      energyTransitions,
      successfulTransitions,
      energyRange,
      averageResponseTime,
      topicMaintenance
    };
  }

  async analyzeGame3Performance(
    transcript: string, 
    topic: string, 
    distractionWords: any[]
  ): Promise<Game3Analysis> {
    const totalWords = distractionWords.length;
    let wordsIntegrated = 0;
    let totalIntegrationQuality = 0;
    let totalIntegrationTime = 0;

    // Analyze each distraction word
    for (const word of distractionWords) {
      try {
        const analysis = await analyzeWordIntegration(transcript, word.word, topic);
        if (analysis.wasIntegrated) {
          wordsIntegrated++;
          totalIntegrationQuality += analysis.integrationQuality;
        }
        if (word.integrationTime) {
          totalIntegrationTime += word.integrationTime;
        }
      } catch (error) {
        console.error('Error analyzing word integration:', error);
      }
    }

    const integrationQuality = wordsIntegrated > 0 
      ? totalIntegrationQuality / wordsIntegrated 
      : 0;

    const averageIntegrationTime = wordsIntegrated > 0 
      ? totalIntegrationTime / wordsIntegrated 
      : 0;

    // Analyze topic coherence
    let topicCoherence = 0.8;
    try {
      const coherenceAnalysis = await analyzeTopicCoherence(transcript, topic);
      topicCoherence = coherenceAnalysis.coherenceScore;
    } catch (error) {
      console.error('Error analyzing topic coherence:', error);
    }

    return {
      wordsIntegrated,
      totalWords,
      topicCoherence,
      integrationQuality,
      averageIntegrationTime
    };
  }

  private estimateEnergyFromMetrics(responseRate: number, averageResponseTime: number): number {
    // Higher response rate and faster times suggest higher energy
    let energy = 5; // baseline
    
    if (responseRate > 0.8) energy += 2;
    else if (responseRate > 0.6) energy += 1;
    else if (responseRate < 0.4) energy -= 1;
    
    if (averageResponseTime < 2) energy += 1;
    else if (averageResponseTime > 4) energy -= 1;
    
    return Math.max(1, Math.min(9, energy));
  }

  private estimateConfidenceFromMetrics(responseRate: number, averageResponseTime: number): number {
    // Higher response rate suggests more confidence
    let confidence = 0.5; // baseline
    
    confidence += responseRate * 0.4; // Up to +0.4
    
    if (averageResponseTime < 2.5) {
      confidence += 0.1; // Quick responses suggest confidence
    } else if (averageResponseTime > 5) {
      confidence -= 0.1; // Very slow responses suggest hesitation
    }
    
    return Math.max(0, Math.min(1, confidence));
  }
}

export const speechAnalysisService = new SpeechAnalysisService();
