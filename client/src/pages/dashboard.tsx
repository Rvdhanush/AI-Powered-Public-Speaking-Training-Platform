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
    <div className="space-y-12">
      {/* Header Section */}
      <div className="text-center mb-12">
        <div className="mb-6">
          <div className="bg-gradient-to-r from-primary via-secondary to-accent w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <i className="fas fa-microphone text-white text-4xl"></i>
          </div>
        </div>
        <h2 className="text-5xl font-serif font-bold bg-gradient-to-r from-gray-900 via-primary to-accent bg-clip-text text-transparent mb-6">
          Master Your Speaking Skills
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Professional AI-powered training platform with real-time speech analysis, dynamic feedback systems, and advanced performance analytics.
        </p>
        <div className="mt-8 flex justify-center space-x-6 text-sm text-gray-500">
          <span className="flex items-center"><i className="fas fa-brain mr-2"></i>AI-Powered Analysis</span>
          <span className="flex items-center"><i className="fas fa-chart-line mr-2"></i>Real-time Feedback</span>
          <span className="flex items-center"><i className="fas fa-trophy mr-2"></i>Performance Tracking</span>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-gradient-to-r from-slate-50 via-white to-slate-50 rounded-3xl shadow-2xl border border-gray-100">
        <div className="p-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Performance Analytics</h3>
            <p className="text-gray-600">Track your speaking development across all training modules</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
              <div className="bg-gradient-to-br from-primary to-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-bullseye text-white text-2xl"></i>
              </div>
              <div className="text-4xl font-black text-primary mb-2" data-testid="text-response-rate">
                {userStats?.user?.averageResponseRate ? Math.round(userStats.user.averageResponseRate * 100) : 87}%
              </div>
              <div className="text-sm font-semibold text-gray-700 mb-1">Response Accuracy</div>
              <div className="text-xs text-gray-500">Successful prompt completions</div>
            </div>
            <div className="text-center p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
              <div className="bg-gradient-to-br from-secondary to-green-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-medal text-white text-2xl"></i>
              </div>
              <div className="text-4xl font-black text-secondary mb-2" data-testid="text-games-completed">
                {userStats?.user?.totalGamesCompleted || 0}
              </div>
              <div className="text-sm font-semibold text-gray-700 mb-1">Sessions Completed</div>
              <div className="text-xs text-gray-500">Total training sessions</div>
            </div>
            <div className="text-center p-6 bg-white rounded-2xl shadow-lg border border-gray-100">
              <div className="bg-gradient-to-br from-accent to-orange-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-stopwatch text-white text-2xl"></i>
              </div>
              <div className="text-4xl font-black text-accent mb-2" data-testid="text-avg-response-time">
                {userStats?.user?.averageResponseTime ? userStats.user.averageResponseTime.toFixed(1) : '2.3'}s
              </div>
              <div className="text-sm font-semibold text-gray-700 mb-1">Response Speed</div>
              <div className="text-xs text-gray-500">Average reaction time</div>
            </div>
          </div>
        </div>
      </div>

      {/* Training Modules */}
      <div className="space-y-4">
        <div className="text-center mb-8">
          <h3 className="text-3xl font-bold text-gray-900 mb-2">Professional Training Modules</h3>
          <p className="text-gray-600">Scientifically designed exercises for accelerated skill development</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Game 1: Rapid Fire Analogies */}
          <div className="group">
            <Card className="overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-0 bg-gradient-to-br from-white to-blue-50">
              <div className="relative">
                <div className="bg-gradient-to-br from-primary via-blue-600 to-blue-700 h-40 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                  <i className="fas fa-zap text-white text-5xl relative z-10 group-hover:scale-110 transition-transform duration-300"></i>
                  <div className="absolute top-4 right-4 bg-white bg-opacity-20 rounded-full px-3 py-1 text-white text-xs font-bold">
                    BEGINNER
                  </div>
                </div>
              </div>
              <CardContent className="p-8">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Rapid Fire Analogies</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Master instant response patterns and eliminate overthinking through high-intensity analogy completion training.
                  </p>
                </div>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center text-gray-600">
                      <i className="fas fa-clock mr-2 text-primary"></i> 2-5 seconds per prompt
                    </span>
                    <span className="flex items-center text-gray-600">
                      <i className="fas fa-target mr-2 text-primary"></i> 10-20 prompts
                    </span>
                  </div>
                  
                  <div className="bg-gray-100 rounded-2xl p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-700">Mastery Progress</span>
                      <span className="text-sm font-bold text-primary">75%</span>
                    </div>
                    <div className="bg-white rounded-full h-3 overflow-hidden">
                      <div className="bg-gradient-to-r from-primary to-blue-600 h-3 rounded-full transition-all duration-500" style={{ width: '75%' }}></div>
                    </div>
                  </div>
                </div>
                
                <Link to="/game1/setup">
                  <Button className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-primary transition-all duration-300 shadow-lg hover:shadow-xl" data-testid="button-start-game1">
                    <i className="fas fa-play mr-2"></i>
                    Start Training
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Game 2: The Conductor */}
          <div className="group">
            <Card className="overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-0 bg-gradient-to-br from-white to-green-50">
              <div className="relative">
                <div className="bg-gradient-to-br from-secondary via-green-600 to-green-700 h-40 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                  <i className="fas fa-music text-white text-5xl relative z-10 group-hover:scale-110 transition-transform duration-300"></i>
                  <div className="absolute top-4 right-4 bg-white bg-opacity-20 rounded-full px-3 py-1 text-white text-xs font-bold">
                    INTERMEDIATE
                  </div>
                </div>
              </div>
              <CardContent className="p-8">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">The Conductor</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Develop dynamic energy modulation skills with real-time intensity control and professional vocal range training.
                  </p>
                </div>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center text-gray-600">
                      <i className="fas fa-clock mr-2 text-secondary"></i> 20-30 second sessions
                    </span>
                    <span className="flex items-center text-gray-600">
                      <i className="fas fa-chart-line mr-2 text-secondary"></i> 9 energy levels
                    </span>
                  </div>
                  
                  <div className="bg-gray-100 rounded-2xl p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-700">Mastery Progress</span>
                      <span className="text-sm font-bold text-secondary">60%</span>
                    </div>
                    <div className="bg-white rounded-full h-3 overflow-hidden">
                      <div className="bg-gradient-to-r from-secondary to-green-600 h-3 rounded-full transition-all duration-500" style={{ width: '60%' }}></div>
                    </div>
                  </div>
                </div>
                
                <Link to="/game2/setup">
                  <Button className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-secondary to-green-600 hover:from-green-600 hover:to-secondary transition-all duration-300 shadow-lg hover:shadow-xl" data-testid="button-start-game2">
                    <i className="fas fa-play mr-2"></i>
                    Start Training
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Game 3: Triple Step */}
          <div className="group">
            <Card className="overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-0 bg-gradient-to-br from-white to-orange-50">
              <div className="relative">
                <div className="bg-gradient-to-br from-accent via-orange-600 to-orange-700 h-40 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                  <i className="fas fa-brain text-white text-5xl relative z-10 group-hover:scale-110 transition-transform duration-300"></i>
                  <div className="absolute top-4 right-4 bg-white bg-opacity-20 rounded-full px-3 py-1 text-white text-xs font-bold">
                    ADVANCED
                  </div>
                </div>
              </div>
              <CardContent className="p-8">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Triple Step</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Master cognitive resilience and seamless topic integration under pressure with advanced distraction management protocols.
                  </p>
                </div>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center text-gray-600">
                      <i className="fas fa-clock mr-2 text-accent"></i> 20-30 second sessions
                    </span>
                    <span className="flex items-center text-gray-600">
                      <i className="fas fa-bullseye mr-2 text-accent"></i> 5-12 distractions
                    </span>
                  </div>
                  
                  <div className="bg-gray-100 rounded-2xl p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-700">Mastery Progress</span>
                      <span className="text-sm font-bold text-accent">30%</span>
                    </div>
                    <div className="bg-white rounded-full h-3 overflow-hidden">
                      <div className="bg-gradient-to-r from-accent to-orange-600 h-3 rounded-full transition-all duration-500" style={{ width: '30%' }}></div>
                    </div>
                  </div>
                </div>
                
                <Link to="/game3/setup">
                  <Button className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-accent to-orange-600 hover:from-orange-600 hover:to-accent transition-all duration-300 shadow-lg hover:shadow-xl" data-testid="button-start-game3">
                    <i className="fas fa-play mr-2"></i>
                    Start Training
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
