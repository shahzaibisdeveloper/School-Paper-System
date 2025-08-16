import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import QuestionBank from "@/pages/question-bank";
import PaperGeneration from "@/pages/paper-generation";
import ApprovalWorkflow from "@/pages/approval-workflow";
import UserManagement from "@/pages/user-management";
import { AppSidebar } from "@/components/ui/sidebar";
import { TopBar } from "@/components/ui/top-bar";
import { useEffect } from "react";
import { i18n } from "@/lib/i18n";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-surface">
      <AppSidebar />
      <div className="ml-64 min-h-screen">
        <TopBar />
        <main>{children}</main>
      </div>
    </div>
  );
}

function AppRouter() {
  const { isAuthenticated } = useAuth();

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        {isAuthenticated ? (
          <ProtectedRoute>
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/dashboard" component={Dashboard} />
              <Route path="/question-bank" component={QuestionBank} />
              <Route path="/paper-generation" component={PaperGeneration} />
              <Route path="/approval-workflow" component={ApprovalWorkflow} />
              <Route path="/user-management" component={UserManagement} />
              <Route component={NotFound} />
            </Switch>
          </ProtectedRoute>
        ) : (
          <Login />
        )}
      </Route>
    </Switch>
  );
}

function App() {
  useEffect(() => {
    // Initialize language on app start
    const language = i18n.getLanguage();
    i18n.setLanguage(language);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AppRouter />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
