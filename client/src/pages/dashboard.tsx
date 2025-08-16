import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  // Mock user ID - in real app, this would come from authentication
  const userId = "demo-user-1";

  const { data: userStats, isLoading } = useQuery({
    queryKey: ['/api/users', userId, 'stats'],
    queryFn: async () => {
      const response = await fetch(`/api/users/${userId}/stats`);
      if (!response.ok) throw new Error('Failed to fetch user stats');
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">
          Master Your Speaking Skills
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Train with AI-powered games designed to build confidence, energy modulation, and resilience under pressure.
        </p>
      </div>

      {/* Progress Overview */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Progress</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-response-rate">
                {userStats?.user?.averageResponseRate ? Math.round(userStats.user.averageResponseRate * 100) : 87}%
              </div>
              <div className="text-sm text-gray-600">Response Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary" data-testid="text-games-completed">
                {userStats?.user?.totalGamesCompleted || 0}
              </div>
              <div className="text-sm text-gray-600">Games Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-accent" data-testid="text-avg-response-time">
                {userStats?.user?.averageResponseTime ? userStats.user.averageResponseTime.toFixed(1) : '2.3'}s
              </div>
              <div className="text-sm text-gray-600">Avg Response Time</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Games Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Game 1: Rapid Fire Analogies */}
        <Card className="overflow-hidden game-card-hover cursor-pointer">
          <div className="bg-gradient-to-br from-primary to-blue-600 h-32 flex items-center justify-center">
            <i className="fas fa-bolt text-white text-4xl"></i>
          </div>
          <CardContent className="p-6">
            <h3 className="text-xl font-serif font-bold text-gray-900 mb-2">Rapid Fire Analogies</h3>
            <p className="text-gray-600 mb-4">
              Build improvisation skills and fight overthinking with instant analogy completion.
            </p>
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span><i className="fas fa-clock mr-1"></i> 2-5 min</span>
              <span><i className="fas fa-trophy mr-1"></i> Level 3</span>
            </div>
            <div className="mb-4">
              <div className="bg-gray-200 rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: '75%' }}></div>
              </div>
              <div className="text-xs text-gray-500 mt-1">Progress: 75%</div>
            </div>
            <Link to="/game1/setup">
              <Button className="w-full" data-testid="button-start-game1">
                Start Game
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Game 2: The Conductor */}
        <Card className="overflow-hidden game-card-hover cursor-pointer">
          <div className="bg-gradient-to-br from-secondary to-green-600 h-32 flex items-center justify-center">
            <i className="fas fa-sliders-h text-white text-4xl"></i>
          </div>
          <CardContent className="p-6">
            <h3 className="text-xl font-serif font-bold text-gray-900 mb-2">The Conductor</h3>
            <p className="text-gray-600 mb-4">
              Master energy modulation and build speaking musicality with dynamic delivery practice.
            </p>
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span><i className="fas fa-clock mr-1"></i> 2-5 min</span>
              <span><i className="fas fa-trophy mr-1"></i> Level 2</span>
            </div>
            <div className="mb-4">
              <div className="bg-gray-200 rounded-full h-2">
                <div className="bg-secondary h-2 rounded-full" style={{ width: '60%' }}></div>
              </div>
              <div className="text-xs text-gray-500 mt-1">Progress: 60%</div>
            </div>
            <Link to="/game2/setup">
              <Button className="w-full bg-secondary hover:bg-green-700" data-testid="button-start-game2">
                Start Game
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Game 3: Triple Step */}
        <Card className="overflow-hidden game-card-hover cursor-pointer">
          <div className="bg-gradient-to-br from-accent to-orange-600 h-32 flex items-center justify-center">
            <i className="fas fa-puzzle-piece text-white text-4xl"></i>
          </div>
          <CardContent className="p-6">
            <h3 className="text-xl font-serif font-bold text-gray-900 mb-2">Triple Step</h3>
            <p className="text-gray-600 mb-4">
              Develop focus and integration skills by handling distractions while maintaining your message.
            </p>
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span><i className="fas fa-clock mr-1"></i> 3-7 min</span>
              <span><i className="fas fa-trophy mr-1"></i> Level 1</span>
            </div>
            <div className="mb-4">
              <div className="bg-gray-200 rounded-full h-2">
                <div className="bg-accent h-2 rounded-full" style={{ width: '30%' }}></div>
              </div>
              <div className="text-xs text-gray-500 mt-1">Progress: 30%</div>
            </div>
            <Link to="/game3/setup">
              <Button className="w-full bg-accent hover:bg-orange-700" data-testid="button-start-game3">
                Start Game
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
