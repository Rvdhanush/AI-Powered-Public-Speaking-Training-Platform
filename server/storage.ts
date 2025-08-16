import { 
  type User, 
  type InsertUser,
  type GameSession,
  type InsertGameSession,
  type GameResult,
  type InsertGameResult,
  type PromptResponse,
  type InsertPromptResponse,
  type DistractionWord,
  type InsertDistractionWord
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStats(userId: string, stats: Partial<User>): Promise<User>;

  // Game session methods
  createGameSession(session: InsertGameSession & { userId: string }): Promise<GameSession>;
  getGameSession(id: string): Promise<GameSession | undefined>;
  updateGameSession(id: string, updates: Partial<GameSession>): Promise<GameSession>;
  getUserSessions(userId: string, limit?: number): Promise<GameSession[]>;

  // Game result methods
  createGameResult(result: InsertGameResult): Promise<GameResult>;
  getGameResult(sessionId: string): Promise<GameResult | undefined>;
  getUserResults(userId: string, gameType?: string): Promise<GameResult[]>;

  // Prompt response methods
  createPromptResponse(response: InsertPromptResponse): Promise<PromptResponse>;
  getSessionResponses(sessionId: string): Promise<PromptResponse[]>;

  // Distraction word methods
  createDistractionWord(word: InsertDistractionWord): Promise<DistractionWord>;
  getSessionWords(sessionId: string): Promise<DistractionWord[]>;
  updateDistractionWord(id: string, updates: Partial<DistractionWord>): Promise<DistractionWord>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private gameSessions: Map<string, GameSession> = new Map();
  private gameResults: Map<string, GameResult> = new Map();
  private promptResponses: Map<string, PromptResponse> = new Map();
  private distractionWords: Map<string, DistractionWord> = new Map();

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      level: 1,
      totalGamesCompleted: 0,
      averageResponseRate: 0,
      averageResponseTime: 0,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserStats(userId: string, stats: Partial<User>): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error('User not found');
    
    const updatedUser = { ...user, ...stats };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  // Game session methods
  async createGameSession(sessionData: InsertGameSession & { userId: string }): Promise<GameSession> {
    const id = randomUUID();
    const session: GameSession = {
      ...sessionData,
      id,
      startedAt: new Date(),
      completedAt: null,
      status: "setup"
    };
    this.gameSessions.set(id, session);
    return session;
  }

  async getGameSession(id: string): Promise<GameSession | undefined> {
    return this.gameSessions.get(id);
  }

  async updateGameSession(id: string, updates: Partial<GameSession>): Promise<GameSession> {
    const session = this.gameSessions.get(id);
    if (!session) throw new Error('Game session not found');
    
    const updatedSession = { ...session, ...updates };
    this.gameSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getUserSessions(userId: string, limit = 10): Promise<GameSession[]> {
    return Array.from(this.gameSessions.values())
      .filter(session => session.userId === userId)
      .sort((a, b) => (b.startedAt?.getTime() || 0) - (a.startedAt?.getTime() || 0))
      .slice(0, limit);
  }

  // Game result methods
  async createGameResult(result: InsertGameResult): Promise<GameResult> {
    const id = randomUUID();
    const gameResult: GameResult = {
      ...result,
      id,
      averageResponseTime: result.averageResponseTime ?? null,
      responseRate: result.responseRate ?? null,
      energyVariationScore: result.energyVariationScore ?? null,
      topicCoherenceScore: result.topicCoherenceScore ?? null,
      wordsIntegrated: result.wordsIntegrated ?? null,
      totalWords: result.totalWords ?? null,
      audioAnalysis: result.audioAnalysis ?? null,
      createdAt: new Date()
    };
    this.gameResults.set(id, gameResult);
    return gameResult;
  }

  async getGameResult(sessionId: string): Promise<GameResult | undefined> {
    return Array.from(this.gameResults.values())
      .find(result => result.sessionId === sessionId);
  }

  async getUserResults(userId: string, gameType?: string): Promise<GameResult[]> {
    const userSessions = Array.from(this.gameSessions.values())
      .filter(session => session.userId === userId);
    
    return Array.from(this.gameResults.values())
      .filter(result => {
        const isUserResult = userSessions.some(session => session.id === result.sessionId);
        if (!isUserResult) return false;
        if (gameType) return result.gameType === gameType;
        return true;
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  // Prompt response methods
  async createPromptResponse(response: InsertPromptResponse): Promise<PromptResponse> {
    const id = randomUUID();
    const promptResponse: PromptResponse = {
      ...response,
      id,
      responseText: response.responseText ?? null,
      responseTime: response.responseTime ?? null,
      wasSpoken: response.wasSpoken ?? null,
      energyLevel: response.energyLevel ?? null,
      confidenceScore: response.confidenceScore ?? null,
      createdAt: new Date()
    };
    this.promptResponses.set(id, promptResponse);
    return promptResponse;
  }

  async getSessionResponses(sessionId: string): Promise<PromptResponse[]> {
    return Array.from(this.promptResponses.values())
      .filter(response => response.sessionId === sessionId)
      .sort((a, b) => a.promptIndex - b.promptIndex);
  }

  // Distraction word methods
  async createDistractionWord(word: InsertDistractionWord): Promise<DistractionWord> {
    const id = randomUUID();
    const distractionWord: DistractionWord = {
      ...word,
      id,
      wasIntegrated: word.wasIntegrated ?? null,
      integrationTime: word.integrationTime ?? null,
      integrationQuality: word.integrationQuality ?? null,
      createdAt: new Date()
    };
    this.distractionWords.set(id, distractionWord);
    return distractionWord;
  }

  async getSessionWords(sessionId: string): Promise<DistractionWord[]> {
    return Array.from(this.distractionWords.values())
      .filter(word => word.sessionId === sessionId)
      .sort((a, b) => a.wordIndex - b.wordIndex);
  }

  async updateDistractionWord(id: string, updates: Partial<DistractionWord>): Promise<DistractionWord> {
    const word = this.distractionWords.get(id);
    if (!word) throw new Error('Distraction word not found');
    
    const updatedWord = { ...word, ...updates };
    this.distractionWords.set(id, updatedWord);
    return updatedWord;
  }
}

export const storage = new MemStorage();

// Initialize demo user
(async () => {
  try {
    const existingUser = await storage.getUserByUsername('demo-user');
    if (!existingUser) {
      await storage.createUser({
        username: 'demo-user',
        password: 'demo'
      });
      console.log('Demo user created');
    }
  } catch (error) {
    console.error('Error creating demo user:', error);
  }
})();
