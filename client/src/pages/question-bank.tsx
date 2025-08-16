import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { QuestionForm } from "@/components/question-form";
import { i18n } from "@/lib/i18n";
import { Question, Subject } from "@shared/schema";
import { Search, Plus, Edit, Copy, Trash2, Filter } from "lucide-react";

export default function QuestionBank() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    subject: "",
    grade: "",
    difficulty: "",
    language: "",
    questionType: "",
  });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);

  const { data: subjects } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: questions, isLoading, refetch } = useQuery<Question[]>({
    queryKey: ["/api/questions", filters],
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const getDifficultyBadge = (difficulty: string) => {
    const variants = {
      easy: "bg-green-100 text-green-800",
      medium: "bg-yellow-100 text-yellow-800",
      hard: "bg-red-100 text-red-800",
    };
    return variants[difficulty as keyof typeof variants] || "bg-gray-100 text-gray-800";
  };

  const getLanguageBadge = (language: string) => {
    const variants = {
      en: "bg-blue-100 text-blue-800",
      ur: "bg-green-100 text-green-800",
      ar: "bg-orange-100 text-orange-800",
    };
    return variants[language as keyof typeof variants] || "bg-gray-100 text-gray-800";
  };

  const getQuestionText = (question: Question) => {
    const questionText = question.questionText as Record<string, string>;
    const currentLang = i18n.getLanguage();
    return questionText[currentLang] || questionText.en || "Question text not available";
  };

  const filteredQuestions = questions?.filter(question => {
    const questionText = getQuestionText(question).toLowerCase();
    return questionText.includes(searchQuery.toLowerCase());
  }) || [];

  return (
    <div className="p-8" data-testid="question-bank-page">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            {i18n.translate("questions.title")}
          </h1>
          <p className="text-text-secondary mt-1">
            {i18n.translate("questions.subtitle")}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-sm border">
            <Search className="text-text-secondary" size={16} />
            <Input
              type="text"
              placeholder={i18n.translate("common.search") + " questions..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-0 outline-none focus:ring-0 w-64"
              data-testid="input-search-questions"
            />
          </div>
          
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-primary text-white hover:bg-blue-700"
                data-testid="button-add-question"
              >
                <Plus className="mr-2" size={16} />
                {i18n.translate("questions.addQuestion")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {selectedQuestion ? "Edit Question" : i18n.translate("questions.addQuestion")}
                </DialogTitle>
              </DialogHeader>
              <QuestionForm
                question={selectedQuestion}
                subjects={subjects || []}
                onSuccess={() => {
                  setIsAddModalOpen(false);
                  setSelectedQuestion(null);
                  refetch();
                }}
                onCancel={() => {
                  setIsAddModalOpen(false);
                  setSelectedQuestion(null);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                {i18n.translate("questions.subject")}
              </label>
              <Select value={filters.subject} onValueChange={(value) => handleFilterChange("subject", value)}>
                <SelectTrigger data-testid="select-filter-subject">
                  <SelectValue placeholder="All Subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Subjects</SelectItem>
                  {subjects?.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                {i18n.translate("questions.grade")}
              </label>
              <Select value={filters.grade} onValueChange={(value) => handleFilterChange("grade", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All Grades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Grades</SelectItem>
                  {[9, 10, 11, 12].map((grade) => (
                    <SelectItem key={grade} value={grade.toString()}>
                      Grade {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                {i18n.translate("questions.difficulty")}
              </label>
              <Select value={filters.difficulty} onValueChange={(value) => handleFilterChange("difficulty", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All Difficulties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Difficulties</SelectItem>
                  <SelectItem value="easy">{i18n.translate("questions.easy")}</SelectItem>
                  <SelectItem value="medium">{i18n.translate("questions.medium")}</SelectItem>
                  <SelectItem value="hard">{i18n.translate("questions.hard")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                {i18n.translate("questions.language")}
              </label>
              <Select value={filters.language} onValueChange={(value) => handleFilterChange("language", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All Languages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Languages</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ur">Urdu</SelectItem>
                  <SelectItem value="ar">Arabic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                {i18n.translate("questions.questionType")}
              </label>
              <Select value={filters.questionType} onValueChange={(value) => handleFilterChange("questionType", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  <SelectItem value="mcq">{i18n.translate("questions.mcq")}</SelectItem>
                  <SelectItem value="short">{i18n.translate("questions.short")}</SelectItem>
                  <SelectItem value="long">{i18n.translate("questions.long")}</SelectItem>
                  <SelectItem value="fill">{i18n.translate("questions.fill")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Questions Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="text-text-secondary mt-4">{i18n.translate("common.loading")}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-surface">
                  <TableHead className="text-text-secondary font-medium">
                    {i18n.translate("questions.questionText")}
                  </TableHead>
                  <TableHead className="text-text-secondary font-medium">
                    {i18n.translate("questions.subject")}
                  </TableHead>
                  <TableHead className="text-text-secondary font-medium">
                    {i18n.translate("questions.grade")}
                  </TableHead>
                  <TableHead className="text-text-secondary font-medium">
                    {i18n.translate("questions.difficulty")}
                  </TableHead>
                  <TableHead className="text-text-secondary font-medium">
                    {i18n.translate("questions.marks")}
                  </TableHead>
                  <TableHead className="text-text-secondary font-medium">
                    {i18n.translate("questions.language")}
                  </TableHead>
                  <TableHead className="text-text-secondary font-medium">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredQuestions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-text-secondary">
                      No questions found. Try adjusting your filters or add some questions.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredQuestions.map((question) => (
                    <TableRow key={question.id} className="hover:bg-surface">
                      <TableCell>
                        <div className="max-w-xs">
                          <div 
                            className={`text-sm text-text-primary truncate ${
                              question.language === "ar" || question.language === "ur" 
                                ? "rtl font-noto-arabic" 
                                : ""
                            }`}
                          >
                            {getQuestionText(question)}
                          </div>
                          <div className="text-xs text-text-secondary mt-1 capitalize">
                            {question.questionType}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-text-primary">
                        {subjects?.find(s => s.id === question.subjectId)?.name || "Unknown"}
                      </TableCell>
                      <TableCell className="text-sm text-text-primary">
                        {question.grade}
                      </TableCell>
                      <TableCell>
                        <Badge className={getDifficultyBadge(question.difficulty)}>
                          {question.difficulty}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-text-primary">
                        {question.marks}
                      </TableCell>
                      <TableCell>
                        <Badge className={getLanguageBadge(question.language)}>
                          {question.language.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedQuestion(question);
                              setIsAddModalOpen(true);
                            }}
                            className="text-primary hover:text-blue-700"
                            data-testid={`button-edit-question-${question.id}`}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-accent hover:text-orange-700"
                            data-testid={`button-copy-question-${question.id}`}
                          >
                            <Copy size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-red-700"
                            data-testid={`button-delete-question-${question.id}`}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
