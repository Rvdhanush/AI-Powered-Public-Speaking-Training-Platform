import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Area, AreaChart } from 'recharts';
import { TrendingUp, TrendingDown, Award, Target, Clock, Zap, Brain, Focus } from "lucide-react";

interface UserStats {
  user: {
    username: string;
    level: number;
    totalGamesCompleted: number;
    averageResponseRate: number;
    averageResponseTime: number;
  };
  totalSessions: number;
  completedSessions: number;
  averageScore: number;
  gameBreakdown: {
    'rapid-fire': number;
    'conductor': number;
    'triple-step': number;
  };
}

interface GameSession {
  id: string;
  gameType: string;
  startedAt: string;
  completedAt: string;
  status: string;
}

interface GameResult {
  id: string;
  sessionId: string;
  gameType: string;
  score: number;
  responseRate: number;
  averageResponseTime: number;
  energyVariationScore: number;
  topicCoherenceScore: number;
  wordsIntegrated: number;
  totalWords: number;
  createdAt: string;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00'];

export default function AnalyticsDashboard() {
  // Fetch user stats
  const { data: userStats } = useQuery<UserStats>({
    queryKey: ["userStats"],
    queryFn: async () => {
      const response = await fetch("/api/users/demo-user-1/stats");
      if (!response.ok) throw new Error("Failed to fetch user stats");
      return response.json();
    },
  });

  // Generate mock historical data for charts (in a real app, this would come from API)
  const generateMockData = () => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      return {
        date: date.toISOString().split('T')[0],
        score: Math.floor(Math.random() * 40) + 60, // 60-100 range
        sessions: Math.floor(Math.random() * 5) + 1,
        responseTime: Math.random() * 2 + 1, // 1-3 seconds
        confidence: Math.floor(Math.random() * 30) + 70, // 70-100 range
      };
    });
    return last30Days;
  };

  const performanceData = generateMockData();

  const gameComparisonData = [
    { game: 'Rapid Fire', sessions: userStats?.gameBreakdown['rapid-fire'] || 0, avgScore: 85, improvement: 12 },
    { game: 'Conductor', sessions: userStats?.gameBreakdown['conductor'] || 0, avgScore: 78, improvement: 8 },
    { game: 'Triple Step', sessions: userStats?.gameBreakdown['triple-step'] || 0, avgScore: 72, improvement: 15 },
  ];

  const skillBreakdown = [
    { name: 'Improvisation', value: 85, color: '#8884d8' },
    { name: 'Energy Control', value: 78, color: '#82ca9d' },
    { name: 'Focus', value: 72, color: '#ffc658' },
    { name: 'Confidence', value: 88, color: '#ff7300' },
  ];

  if (!userStats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
            📊 Analytics Dashboard
          </h1>
          <p className="text-gray-600 text-lg">Track your speaking skills progress and performance insights</p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">Total Sessions</CardTitle>
              <Target className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-800">{userStats.totalSessions}</div>
              <p className="text-xs text-blue-600 mt-1">
                {userStats.completedSessions} completed
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700">Average Score</CardTitle>
              <Award className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-800">{userStats.averageScore.toFixed(1)}</div>
              <p className="text-xs text-green-600 mt-1 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +12% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Response Rate</CardTitle>
              <Zap className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-800">
                {(userStats.user.averageResponseRate * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-purple-600 mt-1">
                Avg response time: {userStats.user.averageResponseTime.toFixed(1)}s
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-700">Speaker Level</CardTitle>
              <Brain className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-800">Level {userStats.user.level}</div>
              <Progress value={75} className="mt-2" />
              <p className="text-xs text-orange-600 mt-1">75% to next level</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Analytics Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="games">Games</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Performance Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Performance Trend (Last 30 Days)
                  </CardTitle>
                  <CardDescription>Your speaking performance over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="score" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Game Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Game Distribution
                  </CardTitle>
                  <CardDescription>Sessions completed by game type</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Rapid Fire', value: userStats.gameBreakdown['rapid-fire'], fill: '#8884d8' },
                          { name: 'Conductor', value: userStats.gameBreakdown['conductor'], fill: '#82ca9d' },
                          { name: 'Triple Step', value: userStats.gameBreakdown['triple-step'], fill: '#ffc658' },
                        ]}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Recent Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Recent Achievements
                </CardTitle>
                <CardDescription>Your latest milestones and improvements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="bg-yellow-100 p-2 rounded-full">
                      <Award className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-yellow-800">Speed Demon</p>
                      <p className="text-sm text-yellow-600">Average response time under 2s</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="bg-green-100 p-2 rounded-full">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-green-800">Consistent Performer</p>
                      <p className="text-sm text-green-600">5 sessions this week</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <Brain className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-blue-800">Triple Step Master</p>
                      <p className="text-sm text-blue-600">90% word integration rate</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Response Time Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Response Time Trend
                  </CardTitle>
                  <CardDescription>How quickly you respond to prompts</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="responseTime" stroke="#82ca9d" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Confidence Levels */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Confidence Progression
                  </CardTitle>
                  <CardDescription>Your speaking confidence over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="confidence" stroke="#ff7300" fill="#ff7300" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Detailed breakdown of your speaking performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">2.1s</div>
                    <p className="text-sm text-gray-600">Avg Response Time</p>
                    <Badge variant="secondary" className="mt-1">-0.3s from last week</Badge>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">87%</div>
                    <p className="text-sm text-gray-600">Response Rate</p>
                    <Badge variant="secondary" className="mt-1">+5% from last week</Badge>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">92%</div>
                    <p className="text-sm text-gray-600">Confidence Score</p>
                    <Badge variant="secondary" className="mt-1">+8% from last week</Badge>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600 mb-2">78%</div>
                    <p className="text-sm text-gray-600">Energy Variation</p>
                    <Badge variant="secondary" className="mt-1">+12% from last week</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Games Tab */}
          <TabsContent value="games" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Game Performance Comparison
                </CardTitle>
                <CardDescription>Compare your performance across different games</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={gameComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="game" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="sessions" fill="#8884d8" name="Sessions Played" />
                    <Bar dataKey="avgScore" fill="#82ca9d" name="Average Score" />
                    <Bar dataKey="improvement" fill="#ffc658" name="Improvement %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Individual Game Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">🚀 Rapid Fire Analogies</CardTitle>
                  <CardDescription>Improvisation & Quick Thinking</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span>Sessions:</span>
                    <span className="font-bold">{userStats.gameBreakdown['rapid-fire']}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Best Score:</span>
                    <span className="font-bold text-green-600">94</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Response Time:</span>
                    <span className="font-bold">1.8s</span>
                  </div>
                  <Progress value={85} className="mt-2" />
                  <p className="text-sm text-gray-600">85% mastery level</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">🎼 The Conductor</CardTitle>
                  <CardDescription>Energy Control & Vocal Variety</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span>Sessions:</span>
                    <span className="font-bold">{userStats.gameBreakdown['conductor']}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Best Score:</span>
                    <span className="font-bold text-green-600">89</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Energy Range:</span>
                    <span className="font-bold">1-9</span>
                  </div>
                  <Progress value={78} className="mt-2" />
                  <p className="text-sm text-gray-600">78% mastery level</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">🎯 Triple Step</CardTitle>
                  <CardDescription>Focus & Distraction Handling</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span>Sessions:</span>
                    <span className="font-bold">{userStats.gameBreakdown['triple-step']}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Best Score:</span>
                    <span className="font-bold text-green-600">82</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Integration Rate:</span>
                    <span className="font-bold">72%</span>
                  </div>
                  <Progress value={72} className="mt-2" />
                  <p className="text-sm text-gray-600">72% mastery level</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Skill Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    Skill Breakdown
                  </CardTitle>
                  <CardDescription>Your current skill levels across different areas</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={skillBreakdown}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}%`}
                      >
                        {skillBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Skill Progress */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Focus className="h-5 w-5" />
                    Skill Progress
                  </CardTitle>
                  <CardDescription>Track your improvement in key speaking skills</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {skillBreakdown.map((skill, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{skill.name}</span>
                        <span className="text-sm font-bold" style={{ color: skill.color }}>
                          {skill.value}%
                        </span>
                      </div>
                      <Progress value={skill.value} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Improvement Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Improvement Recommendations
                </CardTitle>
                <CardDescription>Personalized suggestions to enhance your speaking skills</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">Focus Areas</h4>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                        <Focus className="h-5 w-5 text-orange-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-orange-800">Triple Step Integration</p>
                          <p className="text-sm text-orange-600">Practice integrating random words more smoothly into your speech.</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-blue-800">Response Speed</p>
                          <p className="text-sm text-blue-600">Work on reducing response time while maintaining quality.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">Strengths</h4>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
                        <Award className="h-5 w-5 text-green-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-green-800">Confidence Building</p>
                          <p className="text-sm text-green-600">Your confidence scores are consistently high across all games.</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                        <Zap className="h-5 w-5 text-purple-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-purple-800">Quick Thinking</p>
                          <p className="text-sm text-purple-600">Excellent performance in rapid-fire analogies shows strong improvisation skills.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
