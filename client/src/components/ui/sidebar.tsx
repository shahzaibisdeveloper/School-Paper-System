import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { GraduationCap, BarChart3, HelpCircle, FileText, CheckSquare, Users, Settings, LogOut } from "lucide-react";
import { Button } from "./button";
import { Badge } from "./badge";
import { i18n } from "@/lib/i18n";

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  path: string;
  badge?: number;
  isActive?: boolean;
  onClick?: () => void;
}

function SidebarItem({ icon, label, path, badge, isActive, onClick }: SidebarItemProps) {
  const [, setLocation] = useLocation();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      setLocation(path);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex items-center w-full px-6 py-3 text-left transition-colors duration-200",
        isActive
          ? "text-primary bg-primary/10 border-r-2 border-primary"
          : "text-text-secondary hover:text-primary hover:bg-primary/5"
      )}
      data-testid={`sidebar-${path.replace("/", "")}`}
    >
      <span className="w-5 mr-3">{icon}</span>
      <span className="flex-1">{label}</span>
      {badge && badge > 0 && (
        <Badge className="ml-auto bg-accent text-white text-xs">
          {badge}
        </Badge>
      )}
    </button>
  );
}

export function AppSidebar() {
  const [location] = useLocation();
  const { user, logout, hasRole } = useAuth();

  const navigationItems = [
    {
      icon: <BarChart3 size={20} />,
      label: i18n.translate("navigation.dashboard"),
      path: "/dashboard",
    },
    {
      icon: <HelpCircle size={20} />,
      label: i18n.translate("navigation.questionBank"),
      path: "/question-bank",
    },
    {
      icon: <FileText size={20} />,
      label: i18n.translate("navigation.generatePaper"),
      path: "/paper-generation",
    },
    {
      icon: <CheckSquare size={20} />,
      label: i18n.translate("navigation.approvals"),
      path: "/approval-workflow",
      badge: 3, // This would come from actual data
    },
  ];

  const settingsItems = [
    ...(hasRole("admin") ? [{
      icon: <Users size={20} />,
      label: i18n.translate("navigation.userManagement"),
      path: "/user-management",
    }] : []),
    {
      icon: <Settings size={20} />,
      label: i18n.translate("navigation.settings"),
      path: "/settings",
    },
  ];

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg sidebar-transition">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <GraduationCap className="text-white" size={24} />
          </div>
          <div>
            <h2 className="font-bold text-text-primary">QuizForge</h2>
            <p className="text-xs text-text-secondary">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-6">
        <div className="px-4 mb-4">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Main
          </p>
        </div>

        <div className="space-y-1">
          {navigationItems.map((item) => (
            <SidebarItem
              key={item.path}
              {...item}
              isActive={location === item.path}
            />
          ))}
        </div>

        <div className="px-4 mt-8 mb-4">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Settings
          </p>
        </div>

        <div className="space-y-1">
          {settingsItems.map((item) => (
            <SidebarItem
              key={item.path}
              {...item}
              isActive={location === item.path}
            />
          ))}
        </div>
      </nav>

      {/* User Profile */}
      <div className="absolute bottom-6 left-6 right-6">
        <div className="flex items-center space-x-3 p-3 bg-surface rounded-lg">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">
              {user?.name}
            </p>
            <p className="text-xs text-text-secondary truncate">
              {user?.school}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-text-secondary hover:text-primary"
            data-testid="button-logout"
          >
            <LogOut size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
