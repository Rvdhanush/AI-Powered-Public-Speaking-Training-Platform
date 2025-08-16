import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AudioRecorder } from "@/components/audio-recorder";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { useWebSocket } from "@/hooks/use-websocket";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Game3Active() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const sessionId = params.sessionId as string;

  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [wordsIntegrated, setWordsIntegrated] = useState<string[]>([]);
  const [currentWord, setCurrentWord] = useState("");
  const [wordTimeLeft, setWordTimeLeft] = useState(10);
  const [sessionTranscript, setSessionTranscript] = useState("");
  const [distractionWords, setDistractionWords] = useState<any[]>([]);

  // Fetch session data
  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ['/api/sessions', sessionId],
    queryFn: async () => {
      const response = await fetch(`/api/sessions/${sessionId}`);
      if (!response.ok) throw new Error('Failed to fetch session');
      return response.json();
    }
  });

  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();
  const { sendMessage } = useWebSocket(`/ws`, {
    onOpen: () => {
      sendMessage({ 
        type: 'join_session', 
        sessionId, 
        userId: 'demo-user-1', 
        gameType: 'triple-step' 
      });
    }
  });

  // Generate distraction words
  const generateWordsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/games/triple-step/distraction-words', {
        topic: session?.settings?.topic,
        difficulty: session?.difficulty,
        sessionId
      });
      return response.json();
    },
    onSuccess: (words) => {
      setDistractionWords(words);
      if (words.length > 0) {
        setCurrentWord(words[0].word);
      }
    },
  });

  const finishGameMutation = useMutation({
    mutationFn: async () => {
      // Update session status to completed
      await apiRequest('PATCH', `/api/sessions/${sessionId}`, { 
        status: 'completed',
        completedAt: new Date().toISOString()
      });
      
      // Analyze performance
      const analysisResponse = await apiRequest('POST', '/api/analyze/game3', { 
        sessionId,
        transcript: sessionTranscript,
        topic: session?.settings?.topic
      });
      return analysisResponse.json();
    },
    onSuccess: () => {
      setLocation(`/game3/feedback/${sessionId}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete game analysis. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (session) {
      generateWordsMutation.mutate();
    }
  }, [session]);

  useEffect(() => {
    if (distractionWords.length > 0) {
      startGame();
    }
  }, [distractionWords]);

  useEffect(() => {
    if (transcript) {
      setSessionTranscript(prev => prev + " " + transcript);
      
      // Check if current word was spoken
      if (currentWord && transcript.toLowerCase().includes(currentWord.toLowerCase())) {
        handleWordIntegrated(currentWord);
      }
    }
  }, [transcript, currentWord]);

  const startGame = () => {
    const duration = session?.settings?.duration || 25; // Duration already in seconds
    setTimeLeft(duration);
    setIsRecording(true);
    startListening();

    // Start the countdown timer
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          finishGameMutation.mutate();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Schedule word changes
    scheduleWordChanges();
  };

  const scheduleWordChanges = () => {
    const intervalMs = session?.settings?.wordInterval || 7000; // 5-10 seconds from settings
    
    const scheduleNext = () => {
      if (currentWordIndex >= distractionWords.length - 1) {
        return;
      }

      setTimeout(() => {
        const nextIndex = currentWordIndex + 1;
        setCurrentWordIndex(nextIndex);
        setCurrentWord(distractionWords[nextIndex].word);
        setWordTimeLeft(8); // 8 seconds to integrate each word

        // Start word timer countdown
        let wordTimer = 8;
        const wordInterval = setInterval(() => {
          wordTimer--;
          setWordTimeLeft(wordTimer);
          if (wordTimer <= 0) {
            clearInterval(wordInterval);
            // Auto-advance to next word if not integrated
            if (nextIndex < distractionWords.length - 1) {
              scheduleNext();
            }
          }
        }, 1000);

        scheduleNext();
      }, intervalMs);
    };

    scheduleNext();
  };

  const handleWordIntegrated = (word: string) => {
    setWordsIntegrated(prev => [...prev, word]);
    
    // Notify WebSocket
    sendMessage({
      type: 'word_spoken',
      word,
      integrationTime: 10 - wordTimeLeft,
      sessionId
    });

    // Move to next word immediately
    if (currentWordIndex < distractionWords.length - 1) {
      const nextIndex = currentWordIndex + 1;
      setCurrentWordIndex(nextIndex);
      setCurrentWord(distractionWords[nextIndex].word);
      setWordTimeLeft(10);
    } else {
      // All words completed
      setTimeout(() => {
        finishGameMutation.mutate();
      }, 2000);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = distractionWords.length > 0 ? ((currentWordIndex + 1) / distractionWords.length) * 100 : 0;

  if (sessionLoading || !session) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading game...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-lg">
        <CardContent className="p-8">
          {/* Topic & Timer */}
          <div className="text-center mb-6">
            <div className="text-lg font-medium text-gray-600 mb-2">Speaking about:</div>
            <div className="text-2xl font-serif font-bold text-gray-900 mb-4" data-testid="text-topic">
              "{session.settings.topic}"
            </div>
            <div className="flex items-center justify-center space-x-4">
              <i className="fas fa-clock text-gray-400"></i>
              <span className="text-lg font-semibold text-gray-700" data-testid="text-timer">
                {formatTime(timeLeft)} remaining
              </span>
            </div>
          </div>

          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Words Integrated</span>
              <span data-testid="text-words-progress">
                {wordsIntegrated.length} / {distractionWords.length}
              </span>
            </div>
            <div className="bg-gray-200 rounded-full h-2">
              <div 
                className="bg-accent h-2 rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
                data-testid="progress-bar"
              ></div>
            </div>
          </div>

          {/* Current Distraction Word */}
          <div className="mb-8">
            <div className="text-center mb-4">
              <div className="text-sm text-gray-700 font-medium mb-3">🎯 Integrate this word now:</div>
              <div className="relative">
                <div className="text-5xl font-black text-white bg-gradient-to-br from-accent to-orange-600 px-8 py-6 rounded-2xl inline-block shadow-2xl border-4 border-white" data-testid="text-current-word">
                  {currentWord.toUpperCase()}
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            
            {/* Word Timer */}
            <div className="flex justify-center">
              <div className="bg-gray-200 rounded-full h-2 w-40 shadow-inner">
                <div 
                  className="bg-gradient-to-r from-accent to-orange-600 h-2 rounded-full transition-all duration-1000 shadow-sm" 
                  style={{ width: `${(wordTimeLeft / 8) * 100}%` }}
                  data-testid="word-timer-bar"
                ></div>
              </div>
            </div>
          </div>

          {/* Recently Used Words */}
          {wordsIntegrated.length > 0 && (
            <div className="mb-6">
              <div className="text-sm text-gray-700 font-medium mb-3">✅ Successfully Integrated:</div>
              <div className="flex flex-wrap gap-3">
                {wordsIntegrated.slice(-5).map((word, index) => (
                  <div 
                    key={index} 
                    className="px-4 py-2 bg-gradient-to-r from-green-100 to-green-200 border-2 border-green-400 rounded-full shadow-md"
                    data-testid={`badge-integrated-${index}`}
                  >
                    <span className="text-green-900 font-bold text-lg">{word}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recording Status */}
          <div className="text-center">
            <div className={`w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-4 ${isRecording ? 'recording-pulse' : ''}`}>
              <i className="fas fa-microphone text-white text-2xl"></i>
            </div>
            <div className="text-sm text-gray-600" data-testid="text-status">
              Speaking... Weave in the word naturally
            </div>
          </div>

          {/* Audio Recorder */}
          <AudioRecorder
            isRecording={isRecording}
            onAudioData={(audioData) => {
              sendMessage({ type: 'audio_chunk', audioData });
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
