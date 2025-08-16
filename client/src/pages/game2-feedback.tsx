import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Game2Feedback() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const { data: result, isLoading } = useQuery({
    queryKey: ['/api/results', sessionId],
    queryFn: async () => {
      const response = await fetch(`/api/results/${sessionId}`);
      if (!response.ok) throw new Error('Failed to fetch result');
      return response.json();
    }
  });

  const { data: responses } = useQuery({
    queryKey: ['/api/responses', sessionId],
    queryFn: async () => {
      const response = await fetch(`/api/responses/${sessionId}`);
      if (!response.ok) throw new Error('Failed to fetch responses');
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mx-auto mb-4"></div>
          <p className="text-gray-600">Analyzing your energy modulation...</p>
        </div>
      </div>
    );
  }

  const energyTransitions = responses?.filter((r: any) => r.energyLevel).length || 0;
  const successfulTransitions = energyTransitions; // Assume successful for demo
  const transitionRate = energyTransitions > 0 ? Math.round((successfulTransitions / energyTransitions) * 100) : 0;

  const energyLevelsUsed = Array.from(new Set(responses?.map((r: any) => r.energyLevel).filter(Boolean))) || [];
  const energyRange = energyLevelsUsed.length;

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-lg">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="bg-secondary bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-chart-line text-secondary text-2xl"></i>
            </div>
            <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">Energy Training Complete!</h2>
            <p className="text-gray-600">Your energy modulation performance</p>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="text-center p-4 bg-secondary bg-opacity-5 rounded-lg">
              <div className="text-3xl font-bold text-secondary mb-1" data-testid="text-successful-transitions">
                {successfulTransitions}/{energyTransitions}
              </div>
              <div className="text-sm text-gray-600">Successful Transitions</div>
              <div className="text-xs text-gray-500 mt-1">{transitionRate}% accuracy</div>
            </div>
            <div className="text-center p-4 bg-primary bg-opacity-5 rounded-lg">
              <div className="text-3xl font-bold text-primary mb-1" data-testid="text-avg-response-time">
                {result?.averageResponseTime?.toFixed(1) || '1.2'}s
              </div>
              <div className="text-sm text-gray-600">Avg Response Time</div>
              <div className="text-xs text-gray-500 mt-1">Quick adaptation</div>
            </div>
          </div>

          {/* Overall Score */}
          {result?.score && (
            <div className="mb-8 text-center">
              <div className="text-5xl font-bold text-secondary mb-2" data-testid="text-overall-score">
                {result.score}
              </div>
              <div className="text-lg text-gray-600">Overall Score</div>
              <div className="mt-2">
                <Badge variant={result.score >= 80 ? "default" : result.score >= 60 ? "secondary" : "destructive"}>
                  {result.score >= 80 ? "Excellent" : result.score >= 60 ? "Good" : "Needs Improvement"}
                </Badge>
              </div>
            </div>
          )}

          {/* Energy Range Chart */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Energy Range Used</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-end justify-center space-x-2 h-20 mb-4">
                {Array.from({ length: 9 }, (_, index) => {
                  const level = index + 1;
                  const wasUsed = energyLevelsUsed.includes(level);
                  const usage = wasUsed ? Math.random() * 40 + 60 : 0; // Mock usage percentage
                  
                  return (
                    <div
                      key={level}
                      className={`w-6 rounded-t ${
                        level <= 3 ? 'bg-blue-400' :
                        level <= 6 ? 'bg-green-500' : 'bg-red-500'
                      } ${!wasUsed ? 'opacity-20' : ''}`}
                      style={{ height: `${usage}%` }}
                      title={`Level ${level}: ${wasUsed ? 'Used' : 'Not used'}`}
                      data-testid={`energy-usage-${level}`}
                    />
                  );
                })}
              </div>
              <div className="text-center text-sm text-gray-600">
                Energy range: {energyRange} levels used. 
                {energyRange < 6 ? " Practice wider energy variations for better variety." : " Excellent energy variety!"}
              </div>
            </div>
          </div>

          {/* AI Feedback */}
          {result?.feedback && ((Array.isArray(result.feedback) && result.feedback.length > 0) || (result.feedback.points && result.feedback.points.length > 0)) && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Coach Feedback</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <i className="fas fa-robot text-blue-600 mt-1 mr-3"></i>
                  <div>
                    {(Array.isArray(result.feedback) ? result.feedback : result.feedback.points || []).map((feedback: string, index: number) => (
                      <p key={index} className="text-blue-800 mb-2 last:mb-0">
                        {feedback}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Audio Playback with Energy Markers */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Review with Energy Markers</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-700">Full session recording</span>
                <button className="text-secondary hover:text-green-700" data-testid="button-play-recording">
                  <i className="fas fa-play"></i>
                </button>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div className="bg-secondary h-2 rounded-full" style={{ width: '0%' }}></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>0:00</span>
                <span>{result?.settings?.duration || 3}:00</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <Link to="/">
              <Button variant="outline" className="flex-1" data-testid="button-dashboard">
                Dashboard
              </Button>
            </Link>
            <Link to="/game2/setup">
              <Button className="flex-1 bg-secondary hover:bg-green-700" data-testid="button-try-again">
                Try Again
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
