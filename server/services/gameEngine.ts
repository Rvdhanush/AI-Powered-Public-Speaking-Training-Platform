import { randomUUID } from 'crypto';

export interface Game1Prompt {
  id: string;
  text: string;
  category: string;
}

export interface Game2EnergyLevel {
  level: number;
  description: string;
  color: string;
}

export interface Game3DistractionWord {
  word: string;
  category: string;
  difficulty: number;
}

export class GameEngine {
  private game1Prompts: Game1Prompt[] = [
    { id: '1', text: 'Business is like --', category: 'professional' },
    { id: '2', text: 'Chess is like --', category: 'strategy' },
    { id: '3', text: 'Love is like --', category: 'emotion' },
    { id: '4', text: 'The future is like --', category: 'abstract' },
    { id: '5', text: 'A calendar is like --', category: 'objects' },
    { id: '6', text: 'Success is like --', category: 'achievement' },
    { id: '7', text: 'Learning is like --', category: 'education' },
    { id: '8', text: 'Technology is like --', category: 'innovation' },
    { id: '9', text: 'Friendship is like --', category: 'relationships' },
    { id: '10', text: 'Creativity is like --', category: 'artistic' },
    { id: '11', text: 'Time is like --', category: 'abstract' },
    { id: '12', text: 'Music is like --', category: 'artistic' },
    { id: '13', text: 'Leadership is like --', category: 'professional' },
    { id: '14', text: 'Dreams are like --', category: 'emotion' },
    { id: '15', text: 'Change is like --', category: 'abstract' },
    { id: '16', text: 'Books are like --', category: 'education' },
    { id: '17', text: 'Trust is like --', category: 'relationships' },
    { id: '18', text: 'Innovation is like --', category: 'innovation' },
    { id: '19', text: 'Courage is like --', category: 'emotion' },
    { id: '20', text: 'Nature is like --', category: 'environment' }
  ];

  private game2Topics = [
    "If money didn't exist...",
    "Where I get my inspiration...",
    "The future of technology...",
    "My biggest challenge in life...",
    "What makes a great leader...",
    "The power of storytelling...",
    "How to build lasting relationships...",
    "The importance of creativity...",
    "What I've learned from failure...",
    "The role of education today..."
  ];

  private game3Topics = [
    "My favorite superhero is...",
    "All my life I lived in my city but...",
    "The most important lesson I've learned...",
    "There always is a weakest link...",
    "Innovation in technology...",
    "The future of work...",
    "What makes someone successful...",
    "The power of human connection...",
    "How to overcome obstacles...",
    "The importance of persistence..."
  ];

  private distractionWordBank = [
    // Objects
    'microwave', 'calendar', 'umbrella', 'keyboard', 'mirror', 'doorbell', 'stapler', 'calculator',
    // Food
    'snacks', 'dinner', 'popsicles', 'sandwich', 'pizza', 'coffee', 'chocolate', 'salad',
    // Places  
    'vacation', 'library', 'hospital', 'restaurant', 'museum', 'beach', 'mountain', 'city',
    // Activities
    'politics', 'language', 'exercise', 'dancing', 'reading', 'cooking', 'swimming', 'hiking',
    // Abstract
    'nostalgia', 'freedom', 'justice', 'wisdom', 'courage', 'patience', 'honesty', 'creativity',
    // Animals
    'elephant', 'butterfly', 'dolphin', 'penguin', 'tiger', 'rabbit', 'eagle', 'turtle',
    // Technology
    'smartphone', 'internet', 'algorithm', 'software', 'database', 'network', 'cloud', 'robot',
    // Nature
    'thunderstorm', 'rainbow', 'forest', 'ocean', 'sunset', 'flower', 'river', 'cloud'
  ];

  generateGame1Prompts(difficulty: string): Game1Prompt[] {
    const counts: { [key: string]: number } = {
      'beginner': 10,
      'intermediate': 15, 
      'advanced': 20
    };

    const count = counts[difficulty] || 10;
    const shuffled = [...this.game1Prompts].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  getGame2Topics(): string[] {
    return this.game2Topics;
  }

  getGame3Topics(): string[] {
    return this.game3Topics;
  }

  generateGame2EnergySequence(duration: number): Game2EnergyLevel[] {
    const sequence: Game2EnergyLevel[] = [];
    const intervalMs = Math.random() * 15000 + 15000; // 15-30 seconds
    const totalIntervals = Math.floor((duration * 60 * 1000) / intervalMs);

    for (let i = 0; i < totalIntervals; i++) {
      const level = Math.floor(Math.random() * 9) + 1;
      sequence.push({
        level,
        description: this.getEnergyDescription(level),
        color: this.getEnergyColor(level)
      });
    }

    return sequence;
  }

  generateDistractionWords(topic: string, difficulty: string): Game3DistractionWord[] {
    const counts: { [key: string]: number } = {
      'easy': 5,
      'medium': 8,
      'hard': 12
    };

    const count = counts[difficulty] || 8;
    
    // Filter out words that might be too related to the topic
    const topicWords = topic.toLowerCase().split(' ');
    const availableWords = this.distractionWordBank.filter(word => 
      !topicWords.some(topicWord => 
        word.includes(topicWord) || topicWord.includes(word)
      )
    );

    const shuffled = [...availableWords].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count).map(word => ({
      word,
      category: this.categorizeWord(word),
      difficulty: this.calculateWordDifficulty(word, topic)
    }));
  }

  private getEnergyDescription(level: number): string {
    if (level <= 3) return 'Soft, Calm, Reflective';
    if (level <= 6) return 'Normal Conversation';
    return 'High Energy, Passionate';
  }

  private getEnergyColor(level: number): string {
    if (level <= 3) return 'blue';
    if (level <= 6) return 'green';
    return 'red';
  }

  private categorizeWord(word: string): string {
    const categories: { [key: string]: string[] } = {
      'objects': ['microwave', 'calendar', 'umbrella', 'keyboard', 'mirror', 'doorbell', 'stapler', 'calculator'],
      'food': ['snacks', 'dinner', 'popsicles', 'sandwich', 'pizza', 'coffee', 'chocolate', 'salad'],
      'places': ['vacation', 'library', 'hospital', 'restaurant', 'museum', 'beach', 'mountain', 'city'],
      'activities': ['politics', 'language', 'exercise', 'dancing', 'reading', 'cooking', 'swimming', 'hiking'],
      'abstract': ['nostalgia', 'freedom', 'justice', 'wisdom', 'courage', 'patience', 'honesty', 'creativity'],
      'animals': ['elephant', 'butterfly', 'dolphin', 'penguin', 'tiger', 'rabbit', 'eagle', 'turtle'],
      'technology': ['smartphone', 'internet', 'algorithm', 'software', 'database', 'network', 'cloud', 'robot'],
      'nature': ['thunderstorm', 'rainbow', 'forest', 'ocean', 'sunset', 'flower', 'river', 'cloud']
    };

    for (const [category, words] of Object.entries(categories)) {
      if (words.includes(word)) return category;
    }
    return 'miscellaneous';
  }

  private calculateWordDifficulty(word: string, topic: string): number {
    // Abstract words are generally harder to integrate
    const abstractWords = ['nostalgia', 'freedom', 'justice', 'wisdom', 'politics'];
    if (abstractWords.includes(word)) return 0.8;

    // Technical words can be challenging
    const technicalWords = ['algorithm', 'database', 'network'];
    if (technicalWords.includes(word)) return 0.7;

    // Common objects are easier
    const commonWords = ['microwave', 'dinner', 'vacation'];
    if (commonWords.includes(word)) return 0.3;

    return 0.5; // Default difficulty
  }

  calculateScore(gameType: string, performance: any): number {
    switch (gameType) {
      case 'rapid-fire':
        return this.calculateGame1Score(performance);
      case 'conductor':
        return this.calculateGame2Score(performance);
      case 'triple-step':
        return this.calculateGame3Score(performance);
      default:
        return 0;
    }
  }

  private calculateGame1Score(performance: any): number {
    const { responseRate, averageResponseTime, energyScore, confidenceScore } = performance;
    
    // Response rate is most important (50%)
    let score = responseRate * 50;
    
    // Speed bonus (25%) - faster responses get higher scores
    const speedBonus = Math.max(0, (5 - averageResponseTime) / 5) * 25;
    score += speedBonus;
    
    // Energy score (15%)
    score += (energyScore / 9) * 15;
    
    // Confidence score (10%)
    score += confidenceScore * 10;
    
    return Math.min(100, Math.max(0, Math.round(score)));
  }

  private calculateGame2Score(performance: any): number {
    const { 
      energyTransitions, 
      successfulTransitions, 
      energyRange, 
      averageResponseTime,
      topicMaintenance 
    } = performance;
    
    // Transition success rate (40%)
    const transitionRate = energyTransitions > 0 ? successfulTransitions / energyTransitions : 0;
    let score = transitionRate * 40;
    
    // Energy variety (30%) - wider range is better
    const uniqueEnergyLevels = Array.from(new Set(energyRange)).length;
    const varietyScore = Math.min(1, uniqueEnergyLevels / 6) * 30;
    score += varietyScore;
    
    // Response speed (15%)
    const speedScore = Math.max(0, (3 - averageResponseTime) / 3) * 15;
    score += speedScore;
    
    // Topic maintenance (15%)
    score += topicMaintenance * 15;
    
    return Math.min(100, Math.max(0, Math.round(score)));
  }

  private calculateGame3Score(performance: any): number {
    const { 
      wordsIntegrated, 
      totalWords, 
      topicCoherence, 
      integrationQuality,
      averageIntegrationTime 
    } = performance;
    
    // Integration rate (40%)
    const integrationRate = totalWords > 0 ? wordsIntegrated / totalWords : 0;
    let score = integrationRate * 40;
    
    // Topic coherence (30%)
    score += topicCoherence * 30;
    
    // Integration quality (20%)
    score += integrationQuality * 20;
    
    // Speed bonus (10%)
    const speedBonus = Math.max(0, (10 - averageIntegrationTime) / 10) * 10;
    score += speedBonus;
    
    return Math.min(100, Math.max(0, Math.round(score)));
  }
}

export const gameEngine = new GameEngine();
