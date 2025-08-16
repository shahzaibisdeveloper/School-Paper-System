import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, FileText, Download } from "lucide-react";
import { Paper, Question } from "@shared/schema";
import { i18n } from "@/lib/i18n";

interface PaperWizardProps {
  paper: Paper;
  questions: Question[];
  onExport: (format: "docx" | "pdf") => void;
  onClose: () => void;
}

export function PaperWizard({ paper, questions, onExport, onClose }: PaperWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const getStepProgress = () => {
    return (currentStep / totalSteps) * 100;
  };

  const getQuestionsByType = (type: string) => {
    return questions.filter(q => q.questionType === type);
  };

  const getTotalMarks = () => {
    return questions.reduce((total, question) => total + question.marks, 0);
  };

  const getLanguageDisplay = (language: string) => {
    const languageMap = {
      en: "English",
      ur: "Urdu",
      ar: "Arabic",
    };
    return languageMap[language as keyof typeof languageMap] || language;
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
              <h3 className="text-xl font-semibold text-text-primary mb-2">
                Paper Generated Successfully!
              </h3>
              <p className="text-text-secondary">
                Your question paper has been created with {questions.length} questions
              </p>
            </div>

            {/* Paper Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-surface rounded-lg">
              <div>
                <h4 className="font-semibold text-text-primary mb-3">Paper Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Title:</span>
                    <span className="font-medium">{paper.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Subject:</span>
                    <span className="font-medium">{paper.subjectId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Grade:</span>
                    <span className="font-medium">{paper.grade}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Duration:</span>
                    <span className="font-medium">{paper.duration} minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Language:</span>
                    <span className="font-medium">{getLanguageDisplay(paper.language)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-text-primary mb-3">Question Breakdown</h4>
                <div className="space-y-2 text-sm">
                  {["mcq", "short", "long", "fill"].map((type) => {
                    const typeQuestions = getQuestionsByType(type);
                    if (typeQuestions.length === 0) return null;
                    
                    const totalMarks = typeQuestions.reduce((sum, q) => sum + q.marks, 0);
                    
                    return (
                      <div key={type} className="flex justify-between">
                        <span className="text-text-secondary capitalize">
                          {type === "mcq" && i18n.translate("questions.mcq")}
                          {type === "short" && i18n.translate("questions.short")}
                          {type === "long" && i18n.translate("questions.long")}
                          {type === "fill" && i18n.translate("questions.fill")}:
                        </span>
                        <span className="font-medium">
                          {typeQuestions.length} questions ({totalMarks} marks)
                        </span>
                      </div>
                    );
                  })}
                  <div className="pt-2 border-t border-gray-200">
                    <div className="flex justify-between font-semibold">
                      <span>Total:</span>
                      <span>{questions.length} questions ({getTotalMarks()} marks)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <FileText className="mx-auto h-16 w-16 text-primary mb-4" />
              <h3 className="text-xl font-semibold text-text-primary mb-2">
                Preview Your Paper
              </h3>
              <p className="text-text-secondary">
                Review the questions before exporting
              </p>
            </div>

            {/* Questions Preview */}
            <div className="max-h-96 overflow-y-auto space-y-4">
              {questions.map((question, index) => {
                const questionText = question.questionText as Record<string, string>;
                const displayText = questionText[paper.language] || questionText.en || "Question text not available";
                
                return (
                  <Card key={question.id} className="border-l-4 border-l-primary">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-sm font-medium text-text-primary">
                          Q{index + 1}.
                        </span>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs">
                            {question.questionType.toUpperCase()}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {question.marks} marks
                          </Badge>
                        </div>
                      </div>
                      <p 
                        className={`text-sm text-text-primary mb-2 ${
                          paper.language === "ar" || paper.language === "ur" 
                            ? "rtl font-noto-arabic text-right" 
                            : ""
                        }`}
                      >
                        {displayText}
                      </p>
                      
                      {/* MCQ Options */}
                      {question.questionType === "mcq" && question.options && (
                        <div className="space-y-1 ml-4">
                          {Object.entries(question.options as Record<string, string>).map(([key, value]) => (
                            <p key={key} className="text-xs text-text-secondary">
                              {key.toUpperCase()}. {value}
                            </p>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Download className="mx-auto h-16 w-16 text-accent mb-4" />
              <h3 className="text-xl font-semibold text-text-primary mb-2">
                Export Your Paper
              </h3>
              <p className="text-text-secondary">
                Choose your preferred format to download
              </p>
            </div>

            {/* Export Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="cursor-pointer hover:border-primary transition-colors border-2">
                <CardContent className="p-6 text-center">
                  <FileText className="mx-auto h-12 w-12 text-primary mb-4" />
                  <h4 className="font-semibold text-text-primary mb-2">Microsoft Word</h4>
                  <p className="text-sm text-text-secondary mb-4">
                    Export as .docx with proper formatting and fonts
                  </p>
                  <Button 
                    onClick={() => onExport("docx")}
                    className="w-full"
                    data-testid="button-export-word"
                  >
                    {i18n.translate("papers.exportWord")}
                  </Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:border-primary transition-colors border-2 opacity-60">
                <CardContent className="p-6 text-center">
                  <FileText className="mx-auto h-12 w-12 text-text-secondary mb-4" />
                  <h4 className="font-semibold text-text-secondary mb-2">PDF Format</h4>
                  <p className="text-sm text-text-secondary mb-4">
                    Export as PDF (Coming Soon)
                  </p>
                  <Button 
                    disabled
                    variant="outline"
                    className="w-full"
                    data-testid="button-export-pdf"
                  >
                    {i18n.translate("papers.exportPdf")}
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-start">
                <Clock className="h-5 w-5 text-blue-500 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                  <h5 className="font-medium text-blue-900 mb-1">Export Tips</h5>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Word documents include proper Urdu/Arabic font support</li>
                    <li>• Headers and instructions are automatically included</li>
                    <li>• Answer spaces are provided for subjective questions</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" data-testid="paper-wizard">
      <Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold">
              Paper Generation Complete
            </CardTitle>
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-text-secondary hover:text-text-primary"
              data-testid="button-close-wizard"
            >
              ✕
            </Button>
          </div>
          
          {/* Progress */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-text-secondary mb-2">
              <span>Step {currentStep} of {totalSteps}</span>
              <span>{Math.round(getStepProgress())}% Complete</span>
            </div>
            <Progress value={getStepProgress()} className="h-2" />
          </div>
        </CardHeader>

        <CardContent className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {renderStepContent()}
        </CardContent>

        {/* Navigation */}
        <div className="border-t p-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              data-testid="button-wizard-previous"
            >
              Previous
            </Button>
            
            <div className="flex space-x-2">
              {Array.from({ length: totalSteps }, (_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full ${
                    i + 1 <= currentStep ? "bg-primary" : "bg-gray-300"
                  }`}
                />
              ))}
            </div>

            {currentStep < totalSteps ? (
              <Button
                onClick={() => setCurrentStep(Math.min(totalSteps, currentStep + 1))}
                data-testid="button-wizard-next"
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={onClose}
                className="bg-primary text-white"
                data-testid="button-wizard-finish"
              >
                Finish
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
