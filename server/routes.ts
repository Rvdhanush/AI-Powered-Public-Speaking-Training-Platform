import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { gameEngine } from "./services/gameEngine";
import { speechAnalysisService } from "./services/speechAnalysis";
import { generateGameFeedback } from "./services/openai";
import { insertGameSessionSchema, insertGameResultSchema, insertPromptResponseSchema, insertDistractionWordSchema } from "@shared/schema";

interface WebSocketClient extends WebSocket {
  sessionId?: string;
  userId?: string;
  gameType?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocketClient) => {
    console.log('WebSocket client connected');

    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        await handleWebSocketMessage(ws, data);
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({ 
          type: 'error', 
          message: 'Invalid message format' 
        }));
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  async function handleWebSocketMessage(ws: WebSocketClient, data: any) {
    switch (data.type) {
      case 'join_session':
        ws.sessionId = data.sessionId;
        ws.userId = data.userId;
        ws.gameType = data.gameType;
        break;
        
      case 'audio_chunk':
        if (ws.sessionId) {
          // Process audio data in real-time
          const result = await speechAnalysisService.processAudioChunk(Buffer.from(data.audioData, 'base64'));
          ws.send(JSON.stringify({
            type: 'audio_analysis',
            data: result
          }));
        }
        break;

      case 'energy_change':
        // Broadcast energy level changes to client
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'energy_update',
            level: data.level,
            description: data.description
          }));
        }
        break;

      case 'word_spoken':
        // Handle word integration detection
        if (ws.sessionId && data.word) {
          const words = await storage.getSessionWords(ws.sessionId);
          const word = words.find(w => w.word === data.word);
          if (word) {
            await storage.updateDistractionWord(word.id, {
              wasIntegrated: true,
              integrationTime: data.integrationTime
            });
          }
        }
        break;
    }
  }

  // Game session management
  app.post('/api/sessions', async (req, res) => {
    try {
      const sessionData = insertGameSessionSchema.parse(req.body);
      const userId = req.body.userId; // In a real app, this would come from authentication
      
      if (!userId) {
        return res.status(400).json({ message: 'User ID required' });
      }

      const session = await storage.createGameSession({
        ...sessionData,
        userId
      });

      res.json(session);
    } catch (error) {
      console.error('Session creation error:', error);
      res.status(400).json({ message: 'Invalid session data' });
    }
  });

  app.get('/api/sessions/:id', async (req, res) => {
    try {
      const session = await storage.getGameSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: 'Session not found' });
      }
      res.json(session);
    } catch (error) {
      console.error('Session fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch session' });
    }
  });

  app.patch('/api/sessions/:id', async (req, res) => {
    try {
      const session = await storage.updateGameSession(req.params.id, req.body);
      res.json(session);
    } catch (error) {
      console.error('Session update error:', error);
      res.status(400).json({ message: 'Failed to update session' });
    }
  });

  // Game content generation
  app.get('/api/games/rapid-fire/prompts', (req, res) => {
    try {
      const difficulty = req.query.difficulty as string || 'beginner';
      const prompts = gameEngine.generateGame1Prompts(difficulty);
      res.json(prompts);
    } catch (error) {
      console.error('Prompt generation error:', error);
      res.status(500).json({ message: 'Failed to generate prompts' });
    }
  });

  app.get('/api/games/conductor/topics', (req, res) => {
    try {
      const topics = gameEngine.getGame2Topics();
      res.json(topics);
    } catch (error) {
      console.error('Topic fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch topics' });
    }
  });

  app.post('/api/games/conductor/energy-sequence', (req, res) => {
    try {
      const { duration } = req.body;
      const sequence = gameEngine.generateGame2EnergySequence(duration);
      res.json(sequence);
    } catch (error) {
      console.error('Energy sequence generation error:', error);
      res.status(500).json({ message: 'Failed to generate energy sequence' });
    }
  });

  app.get('/api/games/triple-step/topics', (req, res) => {
    try {
      const topics = gameEngine.getGame3Topics();
      res.json(topics);
    } catch (error) {
      console.error('Topic fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch topics' });
    }
  });

  app.post('/api/games/triple-step/distraction-words', async (req, res) => {
    try {
      const { topic, difficulty, sessionId } = req.body;
      const words = gameEngine.generateDistractionWords(topic, difficulty);
      
      // Store distraction words in database
      if (sessionId) {
        for (let i = 0; i < words.length; i++) {
          await storage.createDistractionWord({
            sessionId,
            word: words[i].word,
            wordIndex: i,
            wasIntegrated: false,
            integrationTime: null,
            integrationQuality: null
          });
        }
      }

      res.json(words);
    } catch (error) {
      console.error('Distraction words generation error:', error);
      res.status(500).json({ message: 'Failed to generate distraction words' });
    }
  });

  // Game results and feedback
  app.post('/api/results', async (req, res) => {
    try {
      const resultData = insertGameResultSchema.parse(req.body);
      const result = await storage.createGameResult(resultData);
      res.json(result);
    } catch (error) {
      console.error('Result creation error:', error);
      res.status(400).json({ message: 'Invalid result data' });
    }
  });

  app.get('/api/results/:sessionId', async (req, res) => {
    try {
      const result = await storage.getGameResult(req.params.sessionId);
      if (!result) {
        return res.status(404).json({ message: 'Result not found' });
      }
      res.json(result);
    } catch (error) {
      console.error('Result fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch result' });
    }
  });

  // Prompt responses
  app.post('/api/responses', async (req, res) => {
    try {
      const responseData = insertPromptResponseSchema.parse(req.body);
      const response = await storage.createPromptResponse(responseData);
      res.json(response);
    } catch (error) {
      console.error('Response creation error:', error);
      res.status(400).json({ message: 'Invalid response data' });
    }
  });

  app.get('/api/responses/:sessionId', async (req, res) => {
    try {
      const responses = await storage.getSessionResponses(req.params.sessionId);
      res.json(responses);
    } catch (error) {
      console.error('Response fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch responses' });
    }
  });

  app.get('/api/sessions/:sessionId/distraction-words', async (req, res) => {
    try {
      const words = await storage.getSessionWords(req.params.sessionId);
      res.json(words);
    } catch (error) {
      console.error('Distraction words fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch distraction words' });
    }
  });

  // Game analysis endpoints
  app.post('/api/analyze/game1', async (req, res) => {
    try {
      const { sessionId } = req.body;
      const session = await storage.getGameSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: 'Session not found' });
      }

      const responses = await storage.getSessionResponses(sessionId);
      const analysis = await speechAnalysisService.analyzeGame1Performance(responses);
      
      const score = gameEngine.calculateScore('rapid-fire', analysis);
      const feedback = await generateGameFeedback('Rapid Fire Analogies', analysis);

      const result = { ...analysis, score, feedback };
      
      // Store the result
      await storage.createGameResult({
        sessionId,
        gameType: 'rapid-fire',
        score,
        feedback: { points: feedback } as Record<string, any>, // Convert array to object
        responseRate: analysis.responseRate,
        averageResponseTime: analysis.averageResponseTime
      });

      res.json(result);
    } catch (error) {
      console.error('Game 1 analysis error:', error);
      res.status(500).json({ message: 'Failed to analyze game performance' });
    }
  });

  app.post('/api/analyze/game2', async (req, res) => {
    try {
      const { sessionId, energyChanges } = req.body;
      const session = await storage.getGameSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: 'Session not found' });
      }

      const responses = await storage.getSessionResponses(sessionId);
      const analysis = await speechAnalysisService.analyzeGame2Performance(responses, energyChanges);
      
      const score = gameEngine.calculateScore('conductor', analysis);
      const feedback = await generateGameFeedback('The Conductor', analysis);

      const result = { ...analysis, score, feedback };
      
      // Store the result
      await storage.createGameResult({
        sessionId,
        gameType: 'conductor',
        score,
        feedback: { points: feedback } as Record<string, any>, // Convert array to object
        energyVariationScore: analysis.energyRange?.length || 0,
        averageResponseTime: analysis.averageResponseTime,
        topicCoherenceScore: analysis.topicMaintenance
      });

      res.json(result);
    } catch (error) {
      console.error('Game 2 analysis error:', error);
      res.status(500).json({ message: 'Failed to analyze game performance' });
    }
  });

  app.post('/api/analyze/game3', async (req, res) => {
    try {
      const { sessionId, transcript, topic } = req.body;
      const session = await storage.getGameSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: 'Session not found' });
      }

      const words = await storage.getSessionWords(sessionId);
      const analysis = await speechAnalysisService.analyzeGame3Performance(transcript, topic, words);
      
      const score = gameEngine.calculateScore('triple-step', analysis);
      const feedback = await generateGameFeedback('Triple Step', analysis);

      const result = { ...analysis, score, feedback };
      
      // Store the result
      await storage.createGameResult({
        sessionId,
        gameType: 'triple-step',
        score,
        feedback: { points: feedback } as Record<string, any>, // Convert array to object
        wordsIntegrated: analysis.wordsIntegrated,
        totalWords: analysis.totalWords,
        topicCoherenceScore: analysis.topicCoherence,
        averageResponseTime: analysis.averageIntegrationTime
      });

      res.json(result);
    } catch (error) {
      console.error('Game 3 analysis error:', error);
      res.status(500).json({ message: 'Failed to analyze game performance' });
    }
  });

  // User progress tracking
  app.get('/api/users/:userId/stats', async (req, res) => {
    try {
      let user = await storage.getUserByUsername('demo-user');
      if (!user) {
        user = await storage.createUser({ username: 'demo-user', password: 'demo' });
      }

      const sessions = await storage.getUserSessions(req.params.userId);
      const results = await storage.getUserResults(req.params.userId);

      const stats = {
        user,
        totalSessions: sessions.length,
        completedSessions: sessions.filter(s => s.status === 'completed').length,
        averageScore: results.length > 0 
          ? results.reduce((sum, r) => sum + r.score, 0) / results.length 
          : 0,
        gameBreakdown: {
          'rapid-fire': results.filter(r => r.gameType === 'rapid-fire').length,
          'conductor': results.filter(r => r.gameType === 'conductor').length,
          'triple-step': results.filter(r => r.gameType === 'triple-step').length
        }
      };

      res.json(stats);
    } catch (error) {
      console.error('User stats error:', error);
      res.status(500).json({ message: 'Failed to fetch user stats' });
    }
  });

  return httpServer;
}
