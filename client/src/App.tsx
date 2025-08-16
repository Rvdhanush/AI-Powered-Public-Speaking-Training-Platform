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
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          {/* Navigation Header */}
          <nav className="bg-surface shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center">
                  <i className="fas fa-microphone-alt text-primary text-2xl mr-3"></i>
                  <h1 className="text-xl font-serif font-bold text-gray-900">SpeakPro AI</h1>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-600">Level 3 Speaker</div>
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <i className="fas fa-user text-white text-sm"></i>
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
