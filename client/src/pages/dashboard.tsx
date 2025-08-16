import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { i18n } from "@/lib/i18n";
import { 
  HelpCircle, 
  FileText, 
  Clock, 
  Users, 
  Plus, 
  Check, 
  TrendingUp,
  ChartBar
} from "lucide-react";

interface Stats {
  totalQuestions: number;
  papersGenerated: number;
  pendingApprovals: number;
  activeTeachers: number;
}

interface Activity {
  id: string;
  type: "question" | "paper" | "approval";
  description: string;
  user: string;
  timestamp: string;
}

export default function Dashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery<Activity[]>({
    queryKey: ["/api/activity"],
  });

  const statsCards = [
    {
      title: i18n.translate("dashboard.totalQuestions"),
      value: stats?.totalQuestions || 0,
      icon: <HelpCircle className="text-primary" size={24} />,
      bgColor: "bg-primary/10",
    },
    {
      title: i18n.translate("dashboard.papersGenerated"),
      value: stats?.papersGenerated || 0,
      icon: <FileText className="text-secondary" size={24} />,
      bgColor: "bg-secondary/10",
    },
    {
      title: i18n.translate("dashboard.pendingApprovals"),
      value: stats?.pendingApprovals || 0,
      icon: <Clock className="text-accent" size={24} />,
      bgColor: "bg-accent/10",
    },
    {
      title: i18n.translate("dashboard.activeTeachers"),
      value: stats?.activeTeachers || 0,
      icon: <Users className="text-purple-600" size={24} />,
      bgColor: "bg-purple-100",
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "question":
        return <Plus className="text-secondary" size={16} />;
      case "paper":
        return <FileText className="text-primary" size={16} />;
      case "approval":
        return <Check className="text-accent" size={16} />;
      default:
        return <TrendingUp className="text-gray-500" size={16} />;
    }
  };

  const subjectData = [
    { name: "Mathematics", count: 342, percentage: 75, color: "bg-primary" },
    { name: "Physics", count: 287, percentage: 60, color: "bg-secondary" },
    { name: "Chemistry", count: 198, percentage: 45, color: "bg-accent" },
    { name: "Biology", count: 156, percentage: 35, color: "bg-purple-500" },
  ];

  if (statsLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8" data-testid="dashboard-page">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-text-secondary">
          Here's what's happening in your question bank today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {statsCards.map((stat, index) => (
          <Card 
            key={index} 
            className="card-hover cursor-pointer"
            data-testid={`stat-card-${index}`}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-text-primary">
                    {stat.value.toLocaleString()}
                  </p>
                </div>
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  {stat.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-text-primary">
              {i18n.translate("dashboard.recentActivity")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-start space-x-4">
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Mock activity data since API endpoint doesn't exist yet */}
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
                    <Plus className="text-white" size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-text-primary">
                      New question added to Mathematics Grade 10
                    </p>
                    <p className="text-xs text-text-secondary">2 hours ago by Sarah Johnson</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <FileText className="text-white" size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-text-primary">
                      Physics Mid-term paper generated
                    </p>
                    <p className="text-xs text-text-secondary">5 hours ago by Ahmed Khan</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                    <Check className="text-white" size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-text-primary">
                      Chemistry paper approved by Principal
                    </p>
                    <p className="text-xs text-text-secondary">1 day ago</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subject Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-text-primary flex items-center">
              <ChartBar className="mr-2" size={20} />
              {i18n.translate("dashboard.questionsBySubject")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {subjectData.map((subject, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 ${subject.color} rounded`}></div>
                      <span className="text-sm text-text-primary">{subject.name}</span>
                    </div>
                    <span className="text-sm font-medium text-text-primary">
                      {subject.count}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${subject.color} h-2 rounded-full transition-all duration-300`}
                      style={{ width: `${subject.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-text-primary">
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border border-gray-200 rounded-lg hover:border-primary transition-colors cursor-pointer">
              <HelpCircle className="text-primary mb-2" size={24} />
              <h3 className="font-medium text-text-primary">Add Question</h3>
              <p className="text-sm text-text-secondary">Create a new question for your bank</p>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg hover:border-primary transition-colors cursor-pointer">
              <FileText className="text-primary mb-2" size={24} />
              <h3 className="font-medium text-text-primary">Generate Paper</h3>
              <p className="text-sm text-text-secondary">Create a new question paper</p>
            </div>
            
            <div className="p-4 border border-gray-200 rounded-lg hover:border-primary transition-colors cursor-pointer">
              <Clock className="text-primary mb-2" size={24} />
              <h3 className="font-medium text-text-primary">Review Pending</h3>
              <p className="text-sm text-text-secondary">Check papers awaiting approval</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
