import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { CountdownTimer } from "@/components/countdown-timer";
import { AudioRecorder } from "@/components/audio-recorder";
import { WaveformVisualizer } from "@/components/waveform-visualizer";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { useWebSocket } from "@/hooks/use-websocket";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Game1Active() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const sessionId = params.sessionId as string;

  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [responses, setResponses] = useState<any[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [promptStartTime, setPromptStartTime] = useState<number | null>(null);

  // Fetch session data
  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ['/api/sessions', sessionId],
    queryFn: async () => {
      const response = await fetch(`/api/sessions/${sessionId}`);
      if (!response.ok) throw new Error('Failed to fetch session');
      return response.json();
    }
  });

  // Fetch prompts based on session settings
  const { data: prompts } = useQuery({
    queryKey: ['/api/games/rapid-fire/prompts', session?.difficulty],
    queryFn: async () => {
      const response = await fetch(`/api/games/rapid-fire/prompts?difficulty=${session?.difficulty}`);
      if (!response.ok) throw new Error('Failed to fetch prompts');
      return response.json();
    },
    enabled: !!session,
  });

  const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();
  const { sendMessage } = useWebSocket(`/ws`, {
    onOpen: () => {
      sendMessage({ 
        type: 'join_session', 
        sessionId, 
        userId: 'demo-user-1', 
        gameType: 'rapid-fire' 
      });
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
      const analysisResponse = await apiRequest('POST', '/api/analyze/game1', { sessionId });
      return analysisResponse.json();
    },
    onSuccess: () => {
      setLocation(`/game1/feedback/${sessionId}`);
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
    if (prompts && prompts.length > 0) {
      startNewPrompt();
    }
  }, [prompts]);

  useEffect(() => {
    if (transcript && promptStartTime) {
      const responseTime = (Date.now() - promptStartTime) / 1000;
      handleResponse(transcript, responseTime, true);
    }
  }, [transcript, promptStartTime]);

  const startNewPrompt = () => {
    const maxPrompts = session?.settings?.promptCount || 10;
    if (currentPromptIndex >= maxPrompts || currentPromptIndex >= (prompts?.length || 0)) {
      finishGameMutation.mutate();
      return;
    }

    setIsRecording(true);
    setPromptStartTime(Date.now());
    startListening();
  };

  const handleResponse = (responseText: string, responseTime: number, wasSpoken: boolean) => {
    // Prevent duplicate responses
    if (!promptStartTime) return;
    
    const prompt = prompts[currentPromptIndex];
    
    const responseData = {
      sessionId,
      promptIndex: currentPromptIndex,
      promptText: prompt.text,
      responseText,
      responseTime,
      wasSpoken,
      confidenceScore: wasSpoken ? Math.random() * 0.5 + 0.5 : 0 // Mock confidence score
    };

    setResponses(prev => [...prev, responseData]);
    saveResponseMutation.mutate(responseData);

    setIsRecording(false);
    setPromptStartTime(null);
    stopListening();

    // Move to next prompt
    setTimeout(() => {
      const nextIndex = currentPromptIndex + 1;
      const maxPrompts = session?.settings?.promptCount || 10;
      
      setCurrentPromptIndex(nextIndex);
      if (nextIndex < maxPrompts && nextIndex < (prompts?.length || 0)) {
        startNewPrompt();
      } else {
        finishGameMutation.mutate();
      }
    }, 1000);
  };

  if (sessionLoading || !session || !prompts) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading game...</p>
        </div>
      </div>
    );
  }

  const maxPrompts = session?.settings?.promptCount || 10;
  const currentPrompt = prompts[currentPromptIndex];
  const progress = ((currentPromptIndex + 1) / maxPrompts) * 100;

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-lg">
        <CardContent className="p-8 text-center">
          {/* Progress */}
          <div className="mb-6">
            <div className="text-sm text-gray-500 mb-2">Progress</div>
            <div className="bg-gray-200 rounded-full h-2 mb-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
                data-testid="progress-bar"
              ></div>
            </div>
            <div className="text-sm font-medium text-gray-700" data-testid="text-counter">
              {currentPromptIndex + 1} / {maxPrompts}
            </div>
          </div>

          {/* Main Prompt */}
          <div className="mb-8">
            <div className="text-3xl font-serif font-bold text-gray-900 mb-6" data-testid="text-prompt">
              "{currentPrompt?.text || 'Loading...'}"
            </div>
            
            {/* Countdown Timer */}
            <div className="relative w-32 h-32 mx-auto mb-6">
              <CountdownTimer
                duration={session.settings.timer * 1000}
                isActive={isRecording}
                onComplete={() => {
                  if (promptStartTime) {
                    handleResponse('', session.settings.timer, false);
                  }
                }}
              />
            </div>
          </div>

          {/* Microphone Status */}
          <div className="mb-8">
            <div className={`w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 ${isRecording ? 'recording-pulse' : ''}`}>
              <i className="fas fa-microphone text-white text-2xl"></i>
            </div>
            <div className="text-sm text-gray-600" data-testid="text-mic-status">
              {isRecording ? 'Listening... Speak now!' : 'Get ready for next prompt...'}
            </div>
          </div>

          {/* Audio Visualization */}
          <WaveformVisualizer isActive={isRecording && isListening} />

          {/* Audio Recorder (hidden, used for processing) */}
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
