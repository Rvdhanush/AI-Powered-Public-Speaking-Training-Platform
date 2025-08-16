import { GoogleGenAI } from "@google/genai";

const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "AIzaSyBmQtWnSo4-1REd-b5Ql4B1Iy9IE9Mga88" });

export interface SpeechAnalysisResult {
  energy: number; // 1-9 scale
  confidence: number; // 0-1 scale
  clarity: number; // 0-1 scale
  pace: number; // words per minute
  sentiment: string;
  keyWords: string[];
  suggestions: string[];
}

export interface TopicCoherenceResult {
  coherenceScore: number; // 0-1 scale
  mainThemes: string[];
  digressions: string[];
  overallMessage: string;
  improvementSuggestions: string[];
}

export interface WordIntegrationResult {
  wasIntegrated: boolean;
  integrationQuality: number; // 0-1 scale
  naturalness: number; // 0-1 scale
  context: string;
  suggestion?: string;
}

export async function analyzeSpeechEnergy(transcript: string, audioMetadata?: any): Promise<SpeechAnalysisResult> {
  try {
    const response = await genai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: `You are an expert speech coach analyzing voice energy and delivery. Analyze the transcript and provide detailed feedback about the speaker's energy, confidence, and delivery quality. Return your analysis in JSON format with these fields:
          - energy: number (1-9 scale, where 1 is whisper-quiet and 9 is high-energy passionate)
          - confidence: number (0-1 scale based on word choice, hesitation patterns, filler words)
          - clarity: number (0-1 scale based on sentence structure and coherence)
          - pace: number (estimated words per minute based on content density)
          - sentiment: string (overall emotional tone: "positive", "neutral", "negative", "energetic", "calm", etc.)
          - keyWords: array of strings (most impactful words or phrases used)
          - suggestions: array of strings (specific actionable advice for improvement)`,
        responseMimeType: "application/json",
      },
      contents: `Analyze this speech transcript: "${transcript}"`
    });

    const result = JSON.parse(response.text || '{}');
    
    return {
      energy: Math.max(1, Math.min(9, Math.round(result.energy || 5))),
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      clarity: Math.max(0, Math.min(1, result.clarity || 0.5)),
      pace: Math.max(60, Math.min(300, result.pace || 120)),
      sentiment: result.sentiment || 'neutral',
      keyWords: Array.isArray(result.keyWords) ? result.keyWords : [],
      suggestions: Array.isArray(result.suggestions) ? result.suggestions : []
    };
  } catch (error) {
    console.error('Speech analysis error:', error);
    throw new Error('Failed to analyze speech energy: ' + (error as Error).message);
  }
}

export async function analyzeTopicCoherence(transcript: string, mainTopic: string): Promise<TopicCoherenceResult> {
  try {
    const response = await genai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: `You are an expert communication coach analyzing topic coherence and message clarity. Evaluate how well the speaker stayed on topic and maintained a coherent narrative thread. Return JSON with:
          - coherenceScore: number (0-1 scale, where 1 is perfectly coherent)
          - mainThemes: array of strings (key themes actually discussed)
          - digressions: array of strings (notable off-topic moments or tangents)
          - overallMessage: string (summary of the speaker's main message)
          - improvementSuggestions: array of strings (specific advice for better topic focus)`,
        responseMimeType: "application/json",
      },
      contents: `Main topic: "${mainTopic}"
          
          Speech transcript: "${transcript}"
          
          Analyze how well the speaker maintained focus on the main topic.`
    });

    const result = JSON.parse(response.text || '{}');
    
    return {
      coherenceScore: Math.max(0, Math.min(1, result.coherenceScore || 0.5)),
      mainThemes: Array.isArray(result.mainThemes) ? result.mainThemes : [],
      digressions: Array.isArray(result.digressions) ? result.digressions : [],
      overallMessage: result.overallMessage || 'Unable to determine main message',
      improvementSuggestions: Array.isArray(result.improvementSuggestions) ? result.improvementSuggestions : []
    };
  } catch (error) {
    console.error('Topic coherence analysis error:', error);
    throw new Error('Failed to analyze topic coherence: ' + (error as Error).message);
  }
}

export async function analyzeWordIntegration(transcript: string, targetWord: string, context: string): Promise<WordIntegrationResult> {
  try {
    const response = await genai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: `You are analyzing how well a speaker integrated a random distraction word into their speech. Evaluate the integration quality. Return JSON with:
          - wasIntegrated: boolean (true if the word appears in the transcript)
          - integrationQuality: number (0-1 scale, how smoothly and naturally it was woven in)
          - naturalness: number (0-1 scale, how organic the integration felt)
          - context: string (describe how the word was used in context)
          - suggestion: string (optional advice for better integration if applicable)`,
        responseMimeType: "application/json",
      },
      contents: `Target word to integrate: "${targetWord}"
          Context/Topic: "${context}"
          
          Speech transcript: "${transcript}"
          
          Analyze how well the speaker integrated the target word.`
    });

    const result = JSON.parse(response.text || '{}');
    
    return {
      wasIntegrated: Boolean(result.wasIntegrated),
      integrationQuality: Math.max(0, Math.min(1, result.integrationQuality || 0)),
      naturalness: Math.max(0, Math.min(1, result.naturalness || 0)),
      context: result.context || 'No integration detected',
      suggestion: result.suggestion
    };
  } catch (error) {
    console.error('Word integration analysis error:', error);
    throw new Error('Failed to analyze word integration: ' + (error as Error).message);
  }
}

export async function generateGameFeedback(gameType: string, performance: any): Promise<string[]> {
  try {
    const response = await genai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: `You are an expert public speaking coach providing personalized feedback. Generate encouraging but constructive feedback based on the game performance. Focus on specific, actionable advice. Return JSON with a "feedback" array of strings.`,
        responseMimeType: "application/json",
      },
      contents: `Game: ${gameType}
          Performance data: ${JSON.stringify(performance)}
          
          Provide 3-5 specific feedback points focusing on strengths and areas for improvement.`
    });

    const result = JSON.parse(response.text || '{}');
    return Array.isArray(result.feedback) ? result.feedback : ['Keep practicing to improve your speaking skills!'];
  } catch (error) {
    console.error('Feedback generation error:', error);
    return ['Great effort! Continue practicing to build your speaking confidence.'];
  }
}
