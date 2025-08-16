import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "./button";
import { Bell, ChevronRight } from "lucide-react";
import { i18n } from "@/lib/i18n";
import { Language } from "@shared/schema";
import { cn } from "@/lib/utils";

const languageMap = {
  en: "EN",
  ur: "UR",
  ar: "AR",
};

export function TopBar() {
  const [location] = useLocation();
  const [currentLanguage, setCurrentLanguage] = useState<Language>(i18n.getLanguage());

  const getSectionTitle = (path: string) => {
    switch (path) {
      case "/dashboard":
        return i18n.translate("navigation.dashboard");
      case "/question-bank":
        return i18n.translate("navigation.questionBank");
      case "/paper-generation":
        return i18n.translate("navigation.generatePaper");
      case "/approval-workflow":
        return i18n.translate("navigation.approvals");
      case "/user-management":
        return i18n.translate("navigation.userManagement");
      default:
        return i18n.translate("navigation.dashboard");
    }
  };

  const handleLanguageChange = (language: Language) => {
    setCurrentLanguage(language);
    i18n.setLanguage(language);
    // Trigger re-render by updating the page
    window.location.reload();
  };

  return (
    <header className="bg-white shadow-sm border-b px-8 py-4">
      <div className="flex items-center justify-between">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-text-secondary">
          <span>QuizForge</span>
          <ChevronRight size={16} />
          <span className="text-text-primary font-medium">
            {getSectionTitle(location)}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-4">
          {/* Language Switcher */}
          <div className="flex bg-surface rounded-lg p-1">
            {(["en", "ur", "ar"] as Language[]).map((lang) => (
              <Button
                key={lang}
                variant="ghost"
                size="sm"
                onClick={() => handleLanguageChange(lang)}
                className={cn(
                  "px-3 py-2 text-sm transition-colors",
                  currentLanguage === lang
                    ? "bg-white text-primary shadow-sm font-medium"
                    : "text-text-secondary hover:text-primary"
                )}
                data-testid={`button-language-${lang}`}
              >
                {languageMap[lang]}
              </Button>
            ))}
          </div>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="sm"
            className="p-2 text-text-secondary hover:text-primary"
            data-testid="button-notifications"
          >
            <Bell size={20} />
          </Button>
        </div>
      </div>
    </header>
  );
}
