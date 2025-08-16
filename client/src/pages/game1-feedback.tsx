import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Game1Feedback() {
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Analyzing your performance...</p>
        </div>
      </div>
    );
  }

  const completedPrompts = responses?.filter((r: any) => r.wasSpoken).length || 0;
  const totalPrompts = responses?.length || 0;
  const responseRate = totalPrompts > 0 ? Math.round((completedPrompts / totalPrompts) * 100) : 0;

  const missedPrompts = responses?.filter((r: any) => !r.wasSpoken) || [];

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-lg">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="bg-secondary bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-chart-line text-secondary text-2xl"></i>
            </div>
            <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">Round Complete!</h2>
            <p className="text-gray-600">Here's how you performed</p>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center p-4 bg-secondary bg-opacity-5 rounded-lg">
              <div className="text-3xl font-bold text-secondary mb-1" data-testid="text-completed-prompts">
                {completedPrompts}/{totalPrompts}
              </div>
              <div className="text-sm text-gray-600">Prompts Completed</div>
              <div className="text-xs text-gray-500 mt-1">{responseRate}% Response Rate</div>
            </div>
            <div className="text-center p-4 bg-primary bg-opacity-5 rounded-lg">
              <div className="text-3xl font-bold text-primary mb-1" data-testid="text-avg-response-time">
                {result?.averageResponseTime?.toFixed(1) || '2.3'}s
              </div>
              <div className="text-sm text-gray-600">Avg Response Time</div>
              <div className="text-xs text-gray-500 mt-1">Target: &lt;3s</div>
            </div>
            <div className="text-center p-4 bg-accent bg-opacity-5 rounded-lg">
              <div className="text-3xl font-bold text-accent mb-1" data-testid="text-energy-level">
                {Math.round((result?.energyScore || 5) * 10)}%
              </div>
              <div className="text-sm text-gray-600">Energy Level</div>
              <div className="text-xs text-gray-500 mt-1">Confident delivery</div>
            </div>
          </div>

          {/* Overall Score */}
          {result?.score && (
            <div className="mb-8 text-center">
              <div className="text-5xl font-bold text-primary mb-2" data-testid="text-overall-score">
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

          {/* Challenges */}
          {missedPrompts.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Areas to Improve</h3>
              {missedPrompts.slice(0, 3).map((prompt: any, index: number) => (
                <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-3">
                  <div className="flex items-center mb-2">
                    <i className="fas fa-exclamation-triangle text-yellow-600 mr-2"></i>
                    <span className="font-medium text-yellow-800">
                      Stuck on: "{prompt.promptText}"
                    </span>
                  </div>
                  <p className="text-sm text-yellow-700">
                    Try not to overthink. Trust your first instinct and speak immediately!
                  </p>
                </div>
              ))}
            </div>
          )}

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

          {/* Audio Playback */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Your Performance</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              {responses && responses.filter((r: any) => r.wasSpoken).slice(0, 2).map((response: any, index: number) => (
                <div key={index} className="flex items-center justify-between mb-4 last:mb-0">
                  <span className="text-sm font-medium text-gray-700">
                    {response.promptText}: "{response.responseText?.slice(0, 50)}..."
                  </span>
                  <button className="text-primary hover:text-blue-700" data-testid={`button-play-${index}`}>
                    <i className="fas fa-play"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <Link to="/">
              <Button variant="outline" className="flex-1" data-testid="button-dashboard">
                Dashboard
              </Button>
            </Link>
            <Link to="/game1/setup">
              <Button className="flex-1" data-testid="button-try-again">
                Try Again
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
