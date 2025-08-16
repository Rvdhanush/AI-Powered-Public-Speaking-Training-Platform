import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Game1Setup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [timer, setTimer] = useState([3]);
  const [difficulty, setDifficulty] = useState("intermediate");

  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      const response = await apiRequest('POST', '/api/sessions', sessionData);
      return response.json();
    },
    onSuccess: (session) => {
      setLocation(`/game1/active/${session.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to start game session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const { data: prompts } = useQuery({
    queryKey: ['/api/games/rapid-fire/prompts', difficulty],
    queryFn: async () => {
      const response = await fetch(`/api/games/rapid-fire/prompts?difficulty=${difficulty}`);
      if (!response.ok) throw new Error('Failed to fetch prompts');
      return response.json();
    }
  });

  const handleStartGame = () => {
    const sessionData = {
      gameType: "rapid-fire",
      difficulty,
      settings: {
        timer: timer[0],
        promptCount: difficulty === "beginner" ? 10 : difficulty === "intermediate" ? 15 : 20
      },
      userId: "demo-user-1" // Mock user ID
    };

    createSessionMutation.mutate(sessionData);
  };

  const getDifficultyInfo = (level: string) => {
    const info = {
      beginner: { count: 10, color: "bg-green-100 text-green-800 border-green-300" },
      intermediate: { count: 15, color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
      advanced: { count: 20, color: "bg-red-100 text-red-800 border-red-300" }
    };
    return info[level as keyof typeof info];
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-2xl border-0 bg-gradient-to-br from-white to-gray-50">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="bg-gradient-to-br from-primary to-blue-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <i className="fas fa-zap text-white text-3xl"></i>
            </div>
            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-3">Rapid Fire Analogies</h2>
            <p className="text-gray-600 text-lg">Master instant response and confidence with lightning-fast analogy completion</p>
            <div className="mt-4 px-6 py-2 bg-primary bg-opacity-10 rounded-full inline-block">
              <span className="text-sm font-medium text-primary">⚡ Instant Response Training</span>
            </div>
          </div>

          <div className="space-y-6">
            {/* Timer Setting */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Timer per prompt
              </label>
              <div className="flex items-center space-x-4">
                <Slider
                  value={timer}
                  onValueChange={setTimer}
                  min={2}
                  max={5}
                  step={1}
                  className="flex-1"
                  data-testid="slider-timer"
                />
                <span className="text-lg font-semibold text-primary min-w-[3rem]" data-testid="text-timer-value">
                  {timer[0]}s
                </span>
              </div>
            </div>

            {/* Difficulty Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
              <div className="grid grid-cols-3 gap-3">
                {["beginner", "intermediate", "advanced"].map((level) => {
                  const info = getDifficultyInfo(level);
                  return (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`${info.color} border rounded-lg p-3 text-center transition-all ${
                        difficulty === level ? 'ring-2 ring-blue-500' : ''
                      }`}
                      data-testid={`button-difficulty-${level}`}
                    >
                      <div className="font-semibold capitalize">{level}</div>
                      <div className="text-xs">{info.count} prompts</div>
                    </button>
                  );
                })}
              </div>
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
                className="flex-1"
                data-testid="button-start-game"
              >
                {createSessionMutation.isPending ? 'Starting...' : 'Start Game'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
