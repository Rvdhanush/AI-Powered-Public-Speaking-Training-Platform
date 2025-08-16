import { GoogleGenAI } from "@google/genai";

const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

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
    if (!process.env.GEMINI_API_KEY) {
      return getDefaultFeedback(gameType, performance);
    }

    const gameSpecificPrompt = getGameSpecificPrompt(gameType, performance);
    
    const response = await genai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: `You are an expert public speaking coach providing personalized feedback. Generate encouraging but constructive feedback based on the game performance. Focus on specific, actionable advice that helps build confidence and improve skills. Always be positive and motivating while providing concrete steps for improvement. Return JSON with a "feedback" array of strings.`,
        responseMimeType: "application/json",
      },
      contents: gameSpecificPrompt
    });

    const result = JSON.parse(response.text || '{}');
    return Array.isArray(result.feedback) ? result.feedback : getDefaultFeedback(gameType, performance);
  } catch (error) {
    console.error('Feedback generation error:', error);
    return getDefaultFeedback(gameType, performance);
  }
}

function getGameSpecificPrompt(gameType: string, performance: any): string {
  switch (gameType) {
    case 'Rapid Fire Analogies':
      return `Game: ${gameType}
Performance Analysis:
- Response Rate: ${performance.responseRate || 0}%
- Average Response Time: ${performance.averageResponseTime || 0}s
- Energy Score: ${performance.energyScore || 0}/9
- Confidence Score: ${performance.confidenceScore || 0}/1
- Total Prompts: ${performance.totalPrompts || 0}
- Completed Prompts: ${performance.completedPrompts || 0}

Provide 3-4 specific feedback points focusing on quick thinking, analogy creation, and confidence building. Address response time, creativity, and areas for improvement.`;
    
    case 'The Conductor':
      return `Game: ${gameType}
Performance Analysis:
- Energy Transitions: ${performance.energyTransitions || 0}
- Successful Transitions: ${performance.successfulTransitions || 0}
- Energy Range Used: ${performance.energyRange?.length || 0} levels
- Average Response Time: ${performance.averageResponseTime || 0}s
- Topic Maintenance: ${performance.topicMaintenance || 0}/1

Provide 3-4 specific feedback points focusing on energy modulation, emotional control, and adaptability. Address transition smoothness and range of expression.`;
    
    case 'Triple Step':
      return `Game: ${gameType}
Performance Analysis:
- Words Integrated: ${performance.wordsIntegrated || 0}/${performance.totalWords || 0}
- Topic Coherence: ${performance.topicCoherence || 0}/1
- Integration Quality: ${performance.integrationQuality || 0}/1
- Average Integration Time: ${performance.averageIntegrationTime || 0}s

Provide 3-4 specific feedback points focusing on word integration skills, topic coherence maintenance, and cognitive flexibility. Address integration smoothness and focus retention.`;
    
    default:
      return `Game: ${gameType}
Performance data: ${JSON.stringify(performance)}

Provide 3-4 specific feedback points focusing on strengths and areas for improvement.`;
  }
}

function getDefaultFeedback(gameType: string, performance: any): string[] {
  switch (gameType) {
    case 'Rapid Fire Analogies':
      const responseRate = performance.responseRate || 0;
      return [
        responseRate >= 70 ? "Excellent response rate! Your quick thinking is impressive." : "Focus on trusting your first instinct - quick responses often lead to creative analogies.",
        performance.averageResponseTime <= 3 ? "Great timing! You're hitting the sweet spot for response speed." : "Try to respond within 3 seconds - your brain's first connection is often the best.",
        "Practice daily analogies to strengthen your creative thinking muscle.",
        "Remember: there are no wrong analogies, only opportunities to explain your creative connections."
      ];
    
    case 'The Conductor':
      const transitions = performance.successfulTransitions || 0;
      return [
        transitions >= 5 ? "Outstanding energy control! You're mastering the art of vocal variety." : "Practice transitioning between calm and energetic speaking to expand your range.",
        "Focus on breathing techniques to support energy changes without straining your voice.",
        "Try recording yourself to hear how your energy shifts affect your message impact.",
        "Great work building emotional flexibility - this skill transfers to all speaking situations."
      ];
    
    case 'Triple Step':
      const integrationRate = performance.totalWords > 0 ? (performance.wordsIntegrated / performance.totalWords * 100) : 0;
      return [
        integrationRate >= 60 ? "Impressive word integration! Your mental agility is developing well." : "Focus on staying calm when distraction words appear - trust your ability to weave them in naturally.",
        "Practice storytelling to improve your skill at connecting unrelated concepts.",
        performance.topicCoherence >= 0.7 ? "Excellent topic focus despite distractions!" : "Work on maintaining your main message thread while incorporating new elements.",
        "This skill builds resilience for handling unexpected situations in real speaking scenarios."
      ];
    
    default:
      return [
        "Great effort! Every practice session builds your speaking confidence.",
        "Continue challenging yourself with different difficulty levels.",
        "Focus on progress, not perfection - speaking skills develop over time.",
        "Regular practice is the key to becoming a more confident and skilled speaker."
      ];
  }
}
