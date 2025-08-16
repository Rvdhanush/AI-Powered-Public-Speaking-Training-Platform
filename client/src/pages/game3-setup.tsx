import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Game3Setup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [duration, setDuration] = useState([25]);

  const { data: topics } = useQuery({
    queryKey: ['/api/games/triple-step/topics'],
    queryFn: async () => {
      const response = await fetch('/api/games/triple-step/topics');
      if (!response.ok) throw new Error('Failed to fetch topics');
      return response.json();
    }
  });

  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      const response = await apiRequest('POST', '/api/sessions', sessionData);
      return response.json();
    },
    onSuccess: (session) => {
      setLocation(`/game3/active/${session.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to start game session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStartGame = () => {
    const finalTopic = customTopic.trim() || selectedTopic;
    
    if (!finalTopic) {
      toast({
        title: "Topic Required",
        description: "Please select a topic or enter a custom one.",
        variant: "destructive",
      });
      return;
    }

    const sessionData = {
      gameType: "triple-step",
      difficulty,
      settings: {
        topic: finalTopic,
        wordCount: difficulty === "easy" ? 5 : difficulty === "medium" ? 8 : 12,
        duration: duration[0], // Duration in seconds
        wordInterval: Math.random() * 5000 + 5000 // 5-10 seconds between words
      },
      userId: "demo-user-1"
    };

    createSessionMutation.mutate(sessionData);
  };

  const getDifficultyInfo = (level: string) => {
    const info = {
      easy: { words: 5, color: "bg-gradient-to-br from-green-50 to-green-100 text-green-800 border-green-300" },
      medium: { words: 8, color: "bg-gradient-to-br from-yellow-50 to-yellow-100 text-yellow-800 border-yellow-300" },
      hard: { words: 12, color: "bg-gradient-to-br from-red-50 to-red-100 text-red-800 border-red-300" }
    };
    return info[level as keyof typeof info];
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-2xl border-0 bg-gradient-to-br from-white to-gray-50">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="bg-gradient-to-br from-accent to-orange-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <i className="fas fa-brain text-white text-3xl"></i>
            </div>
            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-3">Triple Step</h2>
            <p className="text-gray-600 text-lg">Master focus and integration under pressure with distraction challenges</p>
            <div className="mt-4 px-6 py-2 bg-accent bg-opacity-10 rounded-full inline-block">
              <span className="text-sm font-medium text-accent">🧠 Cognitive Resilience Training</span>
            </div>
          </div>

          <div className="space-y-6">
            {/* Topic Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Choose your main topic</label>
              <div className="grid grid-cols-1 gap-3">
                {topics?.map((topic: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedTopic(topic);
                      setCustomTopic("");
                    }}
                    className={`bg-gray-50 border border-gray-200 rounded-lg p-4 text-left hover:bg-gray-100 transition-colors ${
                      selectedTopic === topic ? 'ring-2 ring-accent' : ''
                    }`}
                    data-testid={`button-topic-${index}`}
                  >
                    <div className="font-medium text-gray-900">{topic}</div>
                    <div className="text-sm text-gray-600">
                      {topic.includes("superhero") ? "Discuss heroic qualities and values" :
                       topic.includes("city") ? "Reflect on urban life experiences" :
                       topic.includes("lesson") ? "Share personal wisdom" :
                       "Share your thoughts and experiences"}
                    </div>
                  </button>
                ))}
              </div>
              
              {/* Custom Topic */}
              <div className="mt-3">
                <Input
                  type="text"
                  placeholder="Or enter your own topic..."
                  value={customTopic}
                  onChange={(e) => {
                    setCustomTopic(e.target.value);
                    setSelectedTopic("");
                  }}
                  className="w-full"
                  data-testid="input-custom-topic"
                />
              </div>
            </div>

            {/* Duration Setting */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Challenge duration</label>
              <div className="flex items-center space-x-4 mb-4">
                <Slider
                  value={duration}
                  onValueChange={setDuration}
                  min={20}
                  max={30}
                  step={5}
                  className="flex-1"
                  data-testid="slider-duration"
                />
                <span className="text-lg font-semibold text-accent min-w-[4rem]" data-testid="text-duration-value">
                  {duration[0]}s
                </span>
              </div>
            </div>

            {/* Difficulty Settings */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Distraction Level</label>
              <div className="grid grid-cols-3 gap-4">
                {["easy", "medium", "hard"].map((level) => {
                  const info = getDifficultyInfo(level);
                  const emoji = level === "easy" ? "🌱" : level === "medium" ? "⚡" : "🔥";
                  return (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`${info.color} border rounded-lg p-4 text-center transition-all shadow-sm ${
                        difficulty === level ? 'ring-2 ring-accent scale-105' : 'hover:scale-102'
                      }`}
                      data-testid={`button-difficulty-${level}`}
                    >
                      <div className="text-2xl mb-2">{emoji}</div>
                      <div className="font-semibold capitalize">{level}</div>
                      <div className="text-xs">{info.words} distraction words</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">How to Play:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Start speaking about your chosen topic</li>
                <li>• Random words will appear on screen</li>
                <li>• Integrate each word naturally into your speech</li>
                <li>• Keep your main message coherent throughout</li>
                <li>• Don't pause - flow the words seamlessly</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setLocation('/')} 
                className="flex-1"
                data-testid="button-back"
              >
                Back
              </Button>
              <Button 
                onClick={handleStartGame}
                disabled={createSessionMutation.isPending}
                className="flex-1 bg-accent hover:bg-orange-700"
                data-testid="button-start-challenge"
              >
                {createSessionMutation.isPending ? 'Starting...' : 'Start Challenge'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
