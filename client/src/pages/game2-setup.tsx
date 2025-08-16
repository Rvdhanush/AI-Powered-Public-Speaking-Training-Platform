import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Game2Setup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [duration, setDuration] = useState([3]);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");

  const { data: topics } = useQuery({
    queryKey: ['/api/games/conductor/topics'],
    queryFn: async () => {
      const response = await fetch('/api/games/conductor/topics');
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
      setLocation(`/game2/active/${session.id}`);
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
      gameType: "conductor",
      difficulty: "normal",
      settings: {
        duration: duration[0],
        topic: finalTopic,
        energyChangeInterval: Math.random() * 15000 + 15000 // 15-30 seconds
      },
      userId: "demo-user-1"
    };

    createSessionMutation.mutate(sessionData);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-lg">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="bg-secondary bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-sliders-h text-secondary text-2xl"></i>
            </div>
            <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">The Conductor</h2>
            <p className="text-gray-600">Modulate your energy and tone based on the conductor's signals</p>
          </div>

          <div className="space-y-6">
            {/* Topic Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Choose your topic</label>
              <div className="grid grid-cols-1 gap-3">
                {topics?.map((topic: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedTopic(topic);
                      setCustomTopic("");
                    }}
                    className={`bg-gray-50 border border-gray-200 rounded-lg p-4 text-left hover:bg-gray-100 transition-colors ${
                      selectedTopic === topic ? 'ring-2 ring-secondary' : ''
                    }`}
                    data-testid={`button-topic-${index}`}
                  >
                    <div className="font-medium text-gray-900">{topic}</div>
                    <div className="text-sm text-gray-600">
                      {topic.includes("money") ? "Explore alternative economic systems" :
                       topic.includes("inspiration") ? "Share your sources of creativity" :
                       "Discuss your thoughts and perspectives"}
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Session duration</label>
              <div className="flex items-center space-x-4">
                <Slider
                  value={duration}
                  onValueChange={setDuration}
                  min={2}
                  max={5}
                  step={1}
                  className="flex-1"
                  data-testid="slider-duration"
                />
                <span className="text-lg font-semibold text-secondary min-w-[4rem]" data-testid="text-duration-value">
                  {duration[0]} min
                </span>
              </div>
            </div>

            {/* Energy Level Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Energy levels you'll practice</label>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="text-center p-2 bg-blue-50 rounded">
                  <div className="font-semibold text-blue-800">1-3</div>
                  <div className="text-blue-600">Calm, Reflective</div>
                </div>
                <div className="text-center p-2 bg-green-50 rounded">
                  <div className="font-semibold text-green-800">4-6</div>
                  <div className="text-green-600">Normal Conversation</div>
                </div>
                <div className="text-center p-2 bg-red-50 rounded">
                  <div className="font-semibold text-red-800">7-9</div>
                  <div className="text-red-600">High Energy</div>
                </div>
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
                className="flex-1 bg-secondary hover:bg-green-700"
                data-testid="button-start-speaking"
              >
                {createSessionMutation.isPending ? 'Starting...' : 'Start Speaking'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
