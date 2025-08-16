import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Game3Setup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");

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
        duration: difficulty === "easy" ? 3 : difficulty === "medium" ? 4 : 5,
        wordInterval: Math.random() * 20000 + 20000 // 20-40 seconds
      },
      userId: "demo-user-1"
    };

    createSessionMutation.mutate(sessionData);
  };

  const getDifficultyInfo = (level: string) => {
    const info = {
      easy: { words: 5, duration: 3, color: "bg-green-100 text-green-800 border-green-300" },
      medium: { words: 8, duration: 4, color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
      hard: { words: 12, duration: 5, color: "bg-red-100 text-red-800 border-red-300" }
    };
    return info[level as keyof typeof info];
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-lg">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="bg-accent bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-puzzle-piece text-accent text-2xl"></i>
            </div>
            <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">Triple Step</h2>
            <p className="text-gray-600">Stay focused on your message while integrating random distractions</p>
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

            {/* Difficulty Settings */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Distraction Level</label>
              <div className="grid grid-cols-3 gap-3">
                {["easy", "medium", "hard"].map((level) => {
                  const info = getDifficultyInfo(level);
                  return (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`${info.color} border rounded-lg p-3 text-center transition-all ${
                        difficulty === level ? 'ring-2 ring-accent' : ''
                      }`}
                      data-testid={`button-difficulty-${level}`}
                    >
                      <div className="font-semibold capitalize">{level}</div>
                      <div className="text-xs">{info.words} words / {info.duration} min</div>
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
