import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Game1Setup from "@/pages/game1-setup";
import Game1Active from "@/pages/game1-active";
import Game1Feedback from "@/pages/game1-feedback";
import Game2Setup from "@/pages/game2-setup";
import Game2Active from "@/pages/game2-active";
import Game2Feedback from "@/pages/game2-feedback";
import Game3Setup from "@/pages/game3-setup";
import Game3Active from "@/pages/game3-active";
import Game3Feedback from "@/pages/game3-feedback";
import AnalyticsDashboard from "@/pages/analytics-dashboard";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/game1/setup" component={Game1Setup} />
      <Route path="/game1/active/:sessionId" component={Game1Active} />
      <Route path="/game1/feedback/:sessionId" component={Game1Feedback} />
      <Route path="/game2/setup" component={Game2Setup} />
      <Route path="/game2/active/:sessionId" component={Game2Active} />
      <Route path="/game2/feedback/:sessionId" component={Game2Feedback} />
      <Route path="/game3/setup" component={Game3Setup} />
      <Route path="/game3/active/:sessionId" component={Game3Active} />
      <Route path="/game3/feedback/:sessionId" component={Game3Feedback} />
      <Route path="/analytics" component={AnalyticsDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
          {/* Navigation Header */}
          <nav className="bg-white shadow-lg border-b border-gray-100 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-20">
                <div className="flex items-center">
                  <div className="bg-gradient-to-r from-primary via-secondary to-accent w-12 h-12 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                    <i className="fas fa-microphone text-white text-xl"></i>
                  </div>
                  <div>
                    <h1 className="text-2xl font-black bg-gradient-to-r from-gray-900 via-primary to-accent bg-clip-text text-transparent">VoiceMaster Pro</h1>
                    <p className="text-xs text-gray-500 font-medium">Professional Speech Training Platform</p>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <nav className="flex space-x-4">
                    <a href="/" className="text-sm font-medium text-gray-700 hover:text-primary transition-colors">
                      Dashboard
                    </a>
                    <a href="/analytics" className="text-sm font-medium text-gray-700 hover:text-primary transition-colors">
                      📊 Analytics
                    </a>
                  </nav>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">Elite Speaker</div>
                    <div className="text-xs text-gray-500">Level 3 • 1,247 XP</div>
                  </div>
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fas fa-user text-white text-lg"></i>
                    </div>
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                </div>
              </div>
            </div>
          </nav>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Router />
          </main>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
