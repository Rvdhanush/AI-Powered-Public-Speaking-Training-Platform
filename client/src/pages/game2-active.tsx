import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { EnergyMeter } from "@/components/energy-meter";
import { AudioRecorder } from "@/components/audio-recorder";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { useWebSocket } from "@/hooks/use-websocket";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Game2Active() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const sessionId = params.sessionId as string;

  const [currentEnergyLevel, setCurrentEnergyLevel] = useState(5);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [energyChanges, setEnergyChanges] = useState<any[]>([]);
  const [isBreathing, setIsBreathing] = useState(false);
  const [sessionTranscript, setSessionTranscript] = useState("");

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
        gameType: 'conductor' 
      });
    },
    onMessage: (data) => {
      if (data.type === 'energy_update') {
        setCurrentEnergyLevel(data.level);
        setEnergyChanges(prev => [...prev, {
          level: data.level,
          timestamp: Date.now(),
          description: data.description
        }]);
      }
    }
  });

  const saveResponseMutation = useMutation({
    mutationFn: async (responseData: any) => {
      const response = await apiRequest('POST', '/api/responses', responseData);
      return response.json();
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
      const analysisResponse = await apiRequest('POST', '/api/analyze/game2', { 
        sessionId,
        energyChanges
      });
      return analysisResponse.json();
    },
    onSuccess: () => {
      setLocation(`/game2/feedback/${sessionId}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete game analysis. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Generate energy sequence when session starts
  const { data: energySequence } = useQuery({
    queryKey: ['/api/games/conductor/energy-sequence', session?.settings?.duration],
    queryFn: async () => {
      const response = await fetch('/api/games/conductor/energy-sequence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ duration: session?.settings?.duration })
      });
      if (!response.ok) throw new Error('Failed to generate energy sequence');
      return response.json();
    },
    enabled: !!session,
  });

  useEffect(() => {
    if (session && energySequence) {
      startGame();
    }
  }, [session, energySequence]);

  useEffect(() => {
    if (transcript) {
      setSessionTranscript(prev => prev + " " + transcript);
    }
  }, [transcript]);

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

    // Schedule energy level changes
    scheduleEnergyChanges(duration);
  };

  const scheduleEnergyChanges = (totalDuration: number) => {
    let elapsed = 0;
    const scheduleNext = () => {
      if (elapsed >= totalDuration) return;

      const interval = Math.random() * 15000 + 15000; // 15-30 seconds
      elapsed += interval / 1000;

      setTimeout(() => {
        const newLevel = Math.floor(Math.random() * 9) + 1;
        const shouldBreathe = Math.random() < 0.2; // 20% chance of breathe moment

        if (shouldBreathe) {
          triggerBreatheMode();
          setTimeout(() => {
            setCurrentEnergyLevel(newLevel);
            sendMessage({
              type: 'energy_change',
              level: newLevel,
              description: getEnergyDescription(newLevel)
            });
          }, 3000); // Breathe for 3 seconds
        } else {
          setCurrentEnergyLevel(newLevel);
          sendMessage({
            type: 'energy_change',
            level: newLevel,
            description: getEnergyDescription(newLevel)
          });
        }

        // Save energy change response
        saveResponseMutation.mutate({
          sessionId,
          promptIndex: energyChanges.length,
          promptText: `Energy Level ${newLevel}`,
          responseText: transcript,
          responseTime: 1.0,
          wasSpoken: true,
          energyLevel: newLevel,
          confidenceScore: 0.8
        });

        scheduleNext();
      }, interval);
    };

    scheduleNext();
  };

  const triggerBreatheMode = () => {
    setIsBreathing(true);
    setTimeout(() => {
      setIsBreathing(false);
    }, 3000);
  };

  const getEnergyDescription = (level: number): string => {
    if (level <= 3) return 'Soft, Calm, Reflective';
    if (level <= 6) return 'Normal Conversation';
    return 'High Energy, Passionate';
  };

  const getEnergyColor = (level: number): string => {
    if (level <= 3) return 'text-blue-500';
    if (level <= 6) return 'text-green-500';
    return 'text-red-500';
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (sessionLoading || !session) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mx-auto mb-4"></div>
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
          <div className="text-center mb-8">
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

          {/* Energy Level Display */}
          <div className="mb-8">
            <div className="text-center mb-4">
              <div className={`text-4xl font-bold mb-2 ${getEnergyColor(currentEnergyLevel)}`} data-testid="text-energy-level">
                ENERGY {currentEnergyLevel}
              </div>
              <div className="text-lg text-gray-600" data-testid="text-energy-description">
                {getEnergyDescription(currentEnergyLevel)}
              </div>
            </div>
            
            {/* Energy Meter */}
            <EnergyMeter currentLevel={currentEnergyLevel} height={96} />
          </div>

          {/* Breathe Overlay */}
          {isBreathing && (
            <div className="fixed inset-0 bg-blue-500 bg-opacity-90 flex items-center justify-center z-50" data-testid="breathe-overlay">
              <div className="text-center text-white">
                <div className="text-6xl font-bold mb-4 animate-pulse">BREATHE</div>
                <div className="text-xl">Take a deep breath, then continue</div>
              </div>
            </div>
          )}

          {/* Recording Status */}
          <div className="text-center">
            <div className={`w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4 ${isRecording ? 'recording-pulse' : ''}`}>
              <i className="fas fa-microphone text-white text-2xl"></i>
            </div>
            <div className="text-sm text-gray-600" data-testid="text-status">
              {isBreathing ? 'Take a deep breath...' : 'Speaking... Match the energy level above'}
            </div>
          </div>

          {/* Audio Recorder */}
          <AudioRecorder
            isRecording={isRecording && !isBreathing}
            onAudioData={(audioData) => {
              sendMessage({ type: 'audio_chunk', audioData });
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
