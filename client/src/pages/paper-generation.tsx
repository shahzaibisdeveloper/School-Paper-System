import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { i18n } from "@/lib/i18n";
import { queryClient } from "@/lib/queryClient";
import { Subject, Language, InsertPaper } from "@shared/schema";
import { FileText, Download, Save, RotateCcw } from "lucide-react";

interface QuestionDistribution {
  mcq: { enabled: boolean; count: number; marksEach: number };
  short: { enabled: boolean; count: number; marksEach: number };
  long: { enabled: boolean; count: number; marksEach: number };
  fill: { enabled: boolean; count: number; marksEach: number };
}

interface DifficultyDistribution {
  easy: number;
  medium: number;
  hard: number;
}

export default function PaperGeneration() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [paperData, setPaperData] = useState({
    title: "",
    examType: "mid-term",
    subjectId: "",
    grade: "",
    duration: 180,
    totalMarks: 100,
    language: "en" as Language,
    examDate: "",
    instructions: {},
  });

  const [questionDistribution, setQuestionDistribution] = useState<QuestionDistribution>({
    mcq: { enabled: true, count: 10, marksEach: 2 },
    short: { enabled: true, count: 6, marksEach: 5 },
    long: { enabled: false, count: 4, marksEach: 10 },
    fill: { enabled: false, count: 5, marksEach: 3 },
  });

  const [difficultyDistribution, setDifficultyDistribution] = useState<DifficultyDistribution>({
    easy: 40,
    medium: 40,
    hard: 20,
  });

  const { data: subjects } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const createPaperMutation = useMutation({
    mutationFn: async (paperData: InsertPaper) => {
      const response = await fetch("/api/papers", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paperData),
      });
      
      if (!response.ok) {
        throw new Error("Failed to create paper");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: i18n.translate("common.success"),
        description: "Paper generated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/papers"] });
    },
    onError: (error) => {
      toast({
        title: i18n.translate("common.error"),
        description: error instanceof Error ? error.message : "Failed to generate paper",
        variant: "destructive",
      });
    },
  });

  const handleBasicInfoChange = (field: string, value: any) => {
    setPaperData(prev => ({ ...prev, [field]: value }));
  };

  const handleDistributionChange = (type: keyof QuestionDistribution, field: string, value: any) => {
    setQuestionDistribution(prev => ({
      ...prev,
      [type]: { ...prev[type], [field]: value },
    }));
  };

  const calculateTotalQuestions = () => {
    return Object.values(questionDistribution).reduce(
      (total, dist) => total + (dist.enabled ? dist.count : 0),
      0
    );
  };

  const calculateTotalMarks = () => {
    return Object.values(questionDistribution).reduce(
      (total, dist) => total + (dist.enabled ? dist.count * dist.marksEach : 0),
      0
    );
  };

  const handleGeneratePaper = async () => {
    const selectedQuestions = Object.entries(questionDistribution)
      .filter(([_, dist]) => dist.enabled)
      .map(([type, dist]) => ({ type, count: dist.count, marks: dist.marksEach }));

    const paperPayload: InsertPaper = {
      ...paperData,
      grade: parseInt(paperData.grade),
      totalMarks: calculateTotalMarks(),
      instructions: {
        [paperData.language]: "Read all questions carefully before answering. Answer all questions in the space provided. Use black or blue ink only."
      },
      questionStructure: {
        distribution: questionDistribution,
        difficulty: difficultyDistribution,
      },
      selectedQuestions: [], // This would be populated after question selection
    };

    createPaperMutation.mutate(paperPayload);
  };

  const handleExportWord = async (paperId: string) => {
    try {
      const response = await fetch(`/api/papers/${paperId}/export/docx`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      
      if (!response.ok) {
        throw new Error("Export failed");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `${paperData.title}.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast({
        title: i18n.translate("common.error"),
        description: "Failed to export paper",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-8" data-testid="paper-generation-page">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary">
            {i18n.translate("papers.title")}
          </h1>
          <p className="text-text-secondary mt-1">
            {i18n.translate("papers.subtitle")}
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  currentStep >= step 
                    ? "bg-primary text-white" 
                    : "bg-gray-300 text-gray-600"
                }`}>
                  {step}
                </div>
                <span className={`ml-2 text-sm font-medium ${
                  currentStep >= step ? "text-primary" : "text-text-secondary"
                }`}>
                  {step === 1 && "Basic Info"}
                  {step === 2 && "Configure Paper"}
                  {step === 3 && "Review & Generate"}
                </span>
                {step < 3 && <div className="flex-1 h-px bg-gray-300 mx-4"></div>}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-text-primary">
                Paper Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="title" className="text-sm font-medium text-text-primary">
                    {i18n.translate("papers.paperTitle")} *
                  </Label>
                  <Input
                    id="title"
                    value={paperData.title}
                    onChange={(e) => handleBasicInfoChange("title", e.target.value)}
                    placeholder="e.g., Mathematics Mid-term Exam"
                    className="mt-2"
                    data-testid="input-paper-title"
                  />
                </div>

                <div>
                  <Label htmlFor="examType" className="text-sm font-medium text-text-primary">
                    {i18n.translate("papers.examType")}
                  </Label>
                  <Select 
                    value={paperData.examType} 
                    onValueChange={(value) => handleBasicInfoChange("examType", value)}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-exam-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mid-term">Mid-term</SelectItem>
                      <SelectItem value="final">Final</SelectItem>
                      <SelectItem value="quiz">Quiz</SelectItem>
                      <SelectItem value="assignment">Assignment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="subject" className="text-sm font-medium text-text-primary">
                    {i18n.translate("questions.subject")} *
                  </Label>
                  <Select 
                    value={paperData.subjectId} 
                    onValueChange={(value) => handleBasicInfoChange("subjectId", value)}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-subject">
                      <SelectValue placeholder="Select Subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects?.map((subject) => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="grade" className="text-sm font-medium text-text-primary">
                    {i18n.translate("questions.grade")} *
                  </Label>
                  <Select 
                    value={paperData.grade} 
                    onValueChange={(value) => handleBasicInfoChange("grade", value)}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-grade">
                      <SelectValue placeholder="Select Grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {[9, 10, 11, 12].map((grade) => (
                        <SelectItem key={grade} value={grade.toString()}>
                          Grade {grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="duration" className="text-sm font-medium text-text-primary">
                    {i18n.translate("papers.duration")}
                  </Label>
                  <Input
                    id="duration"
                    type="number"
                    value={paperData.duration}
                    onChange={(e) => handleBasicInfoChange("duration", parseInt(e.target.value))}
                    placeholder="180"
                    className="mt-2"
                    data-testid="input-duration"
                  />
                </div>

                <div>
                  <Label htmlFor="totalMarks" className="text-sm font-medium text-text-primary">
                    {i18n.translate("papers.totalMarks")}
                  </Label>
                  <Input
                    id="totalMarks"
                    type="number"
                    value={calculateTotalMarks()}
                    readOnly
                    className="mt-2 bg-gray-50"
                    data-testid="input-total-marks"
                  />
                </div>

                <div>
                  <Label htmlFor="language" className="text-sm font-medium text-text-primary">
                    {i18n.translate("questions.language")}
                  </Label>
                  <Select 
                    value={paperData.language} 
                    onValueChange={(value: Language) => handleBasicInfoChange("language", value)}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-language">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="ur">Urdu</SelectItem>
                      <SelectItem value="ar">Arabic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="examDate" className="text-sm font-medium text-text-primary">
                    {i18n.translate("papers.examDate")}
                  </Label>
                  <Input
                    id="examDate"
                    type="date"
                    value={paperData.examDate}
                    onChange={(e) => handleBasicInfoChange("examDate", e.target.value)}
                    className="mt-2"
                    data-testid="input-exam-date"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={() => setCurrentStep(2)}
                  disabled={!paperData.title || !paperData.subjectId || !paperData.grade}
                  data-testid="button-next-step"
                >
                  Next Step
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Question Configuration */}
        {currentStep === 2 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-text-primary">
                Question Selection & Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Question Types */}
              <div>
                <h4 className="text-md font-medium text-text-primary mb-4">
                  Question Type Distribution
                </h4>
                <div className="space-y-4">
                  {Object.entries(questionDistribution).map(([type, dist]) => (
                    <div key={type} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          checked={dist.enabled}
                          onCheckedChange={(checked) => handleDistributionChange(type as keyof QuestionDistribution, "enabled", checked)}
                          data-testid={`checkbox-${type}`}
                        />
                        <span className="text-sm font-medium capitalize">
                          {type === "mcq" && i18n.translate("questions.mcq")}
                          {type === "short" && i18n.translate("questions.short")}
                          {type === "long" && i18n.translate("questions.long")}
                          {type === "fill" && i18n.translate("questions.fill")}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-text-secondary">Questions:</span>
                          <Input
                            type="number"
                            value={dist.count}
                            onChange={(e) => handleDistributionChange(type as keyof QuestionDistribution, "count", parseInt(e.target.value))}
                            className="w-16 text-center"
                            disabled={!dist.enabled}
                            data-testid={`input-${type}-count`}
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-text-secondary">Marks Each:</span>
                          <Input
                            type="number"
                            value={dist.marksEach}
                            onChange={(e) => handleDistributionChange(type as keyof QuestionDistribution, "marksEach", parseInt(e.target.value))}
                            className="w-16 text-center"
                            disabled={!dist.enabled}
                            data-testid={`input-${type}-marks`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Difficulty Distribution */}
              <div>
                <h4 className="text-md font-medium text-text-primary mb-4">
                  Difficulty Level Distribution
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  {Object.entries(difficultyDistribution).map(([level, percentage]) => (
                    <div key={level} className="text-center p-4 border border-gray-200 rounded-lg">
                      <div className={`text-2xl font-bold ${
                        level === "easy" ? "text-secondary" : 
                        level === "medium" ? "text-accent" : "text-red-500"
                      }`}>
                        {percentage}%
                      </div>
                      <div className="text-sm text-text-secondary capitalize mb-2">
                        {i18n.translate(`questions.${level}`)}
                      </div>
                      <Slider
                        value={[percentage]}
                        onValueChange={([value]) => setDifficultyDistribution(prev => ({ ...prev, [level]: value }))}
                        max={100}
                        step={5}
                        className="w-full"
                        data-testid={`slider-${level}`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="text-sm text-text-secondary">
                  Total Questions: <span className="font-medium">{calculateTotalQuestions()}</span> | 
                  Total Marks: <span className="font-medium">{calculateTotalMarks()}</span>
                </div>
                <div className="space-x-4">
                  <Button variant="outline" onClick={() => setCurrentStep(1)} data-testid="button-previous">
                    Previous
                  </Button>
                  <Button onClick={() => setCurrentStep(3)} data-testid="button-next-review">
                    Review & Generate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Review & Generate */}
        {currentStep === 3 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-text-primary">
                Review & Generate Paper
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Paper Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-surface rounded-lg">
                <div>
                  <h5 className="font-medium text-text-primary mb-2">Paper Details</h5>
                  <div className="space-y-1 text-sm">
                    <div><span className="text-text-secondary">Title:</span> {paperData.title}</div>
                    <div><span className="text-text-secondary">Type:</span> {paperData.examType}</div>
                    <div><span className="text-text-secondary">Subject:</span> {subjects?.find(s => s.id === paperData.subjectId)?.name}</div>
                    <div><span className="text-text-secondary">Grade:</span> {paperData.grade}</div>
                    <div><span className="text-text-secondary">Duration:</span> {paperData.duration} minutes</div>
                  </div>
                </div>
                <div>
                  <h5 className="font-medium text-text-primary mb-2">Question Distribution</h5>
                  <div className="space-y-1 text-sm">
                    {Object.entries(questionDistribution)
                      .filter(([_, dist]) => dist.enabled)
                      .map(([type, dist]) => (
                        <div key={type}>
                          <span className="text-text-secondary capitalize">{type}:</span> {dist.count} questions × {dist.marksEach} marks
                        </div>
                      ))}
                    <div className="pt-2 border-t">
                      <span className="font-medium">Total: {calculateTotalQuestions()} questions, {calculateTotalMarks()} marks</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <Button variant="outline" onClick={() => setCurrentStep(2)} data-testid="button-back-config">
                  Back to Configuration
                </Button>
                <div className="space-x-4">
                  <Button 
                    variant="outline" 
                    onClick={() => {/* Save as draft */}}
                    data-testid="button-save-draft"
                  >
                    <Save className="mr-2" size={16} />
                    {i18n.translate("papers.saveDraft")}
                  </Button>
                  <Button 
                    onClick={handleGeneratePaper}
                    disabled={createPaperMutation.isPending}
                    className="bg-primary text-white hover:bg-blue-700"
                    data-testid="button-generate-paper"
                  >
                    <FileText className="mr-2" size={16} />
                    {createPaperMutation.isPending ? "Generating..." : i18n.translate("papers.generatePaper")}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
