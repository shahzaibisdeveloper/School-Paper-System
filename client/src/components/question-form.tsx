import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { i18n } from "@/lib/i18n";
import { Question, Subject, Language, QuestionType, Difficulty, insertQuestionSchema } from "@shared/schema";
import { z } from "zod";

interface QuestionFormProps {
  question?: Question | null;
  subjects: Subject[];
  onSuccess: () => void;
  onCancel: () => void;
}

const questionFormSchema = insertQuestionSchema.extend({
  optionA: z.string().optional(),
  optionB: z.string().optional(),
  optionC: z.string().optional(),
  optionD: z.string().optional(),
  correctOption: z.string().optional(),
});

type QuestionFormData = z.infer<typeof questionFormSchema>;

export function QuestionForm({ question, subjects, onSuccess, onCancel }: QuestionFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("en");
  const [questionType, setQuestionType] = useState<QuestionType>("mcq");

  const form = useForm<QuestionFormData>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: {
      questionText: { en: "" },
      questionType: "mcq",
      subjectId: "",
      grade: 9,
      difficulty: "easy",
      marks: 1,
      language: "en",
      tags: [],
      optionA: "",
      optionB: "",
      optionC: "",
      optionD: "",
      correctOption: "",
      correctAnswer: "",
      explanation: { en: "" },
    },
  });

  useEffect(() => {
    if (question) {
      const questionText = question.questionText as Record<string, string>;
      const explanation = question.explanation as Record<string, string> || {};
      const options = question.options as Record<string, string> || {};
      
      form.reset({
        questionText: questionText,
        questionType: question.questionType,
        subjectId: question.subjectId || "",
        grade: question.grade,
        difficulty: question.difficulty,
        marks: question.marks,
        language: question.language,
        tags: question.tags as string[] || [],
        optionA: options.a || "",
        optionB: options.b || "",
        optionC: options.c || "",
        optionD: options.d || "",
        correctOption: question.correctAnswer || "",
        correctAnswer: question.correctAnswer || "",
        explanation: explanation,
      });
      
      setSelectedLanguage(question.language);
      setQuestionType(question.questionType);
    }
  }, [question, form]);

  const createQuestionMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = question ? `/api/questions/${question.id}` : "/api/questions";
      const method = question ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error("Failed to save question");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: i18n.translate("common.success"),
        description: question ? "Question updated successfully" : "Question created successfully",
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: i18n.translate("common.error"),
        description: error instanceof Error ? error.message : "Failed to save question",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: QuestionFormData) => {
    const { optionA, optionB, optionC, optionD, correctOption, ...rest } = data;
    
    const payload = {
      ...rest,
      createdBy: user?.id,
    };

    // Handle MCQ options
    if (data.questionType === "mcq") {
      payload.options = {
        a: optionA || "",
        b: optionB || "",
        c: optionC || "",
        d: optionD || "",
      };
      payload.correctAnswer = correctOption;
    } else {
      payload.correctAnswer = data.correctAnswer;
    }

    createQuestionMutation.mutate(payload);
  };

  const handleLanguageChange = (language: Language) => {
    setSelectedLanguage(language);
    form.setValue("language", language);
  };

  const handleQuestionTypeChange = (type: QuestionType) => {
    setQuestionType(type);
    form.setValue("questionType", type);
  };

  const getTextDirection = (language: Language) => {
    return language === "ar" || language === "ur" ? "rtl" : "ltr";
  };

  const getFontClass = (language: Language) => {
    return language === "ar" || language === "ur" ? "font-noto-arabic" : "font-inter";
  };

  return (
    <div className="space-y-6" data-testid="question-form">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="subjectId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{i18n.translate("questions.subject")} *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-question-subject">
                        <SelectValue placeholder="Select Subject" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {subjects.map((subject) => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="grade"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{i18n.translate("questions.grade")} *</FormLabel>
                  <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString()}>
                    <FormControl>
                      <SelectTrigger data-testid="select-question-grade">
                        <SelectValue placeholder="Select Grade" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {[9, 10, 11, 12].map((grade) => (
                        <SelectItem key={grade} value={grade.toString()}>
                          Grade {grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="questionType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{i18n.translate("questions.questionType")} *</FormLabel>
                  <Select onValueChange={(value: QuestionType) => {
                    field.onChange(value);
                    handleQuestionTypeChange(value);
                  }} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-question-type">
                        <SelectValue placeholder="Select Type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="mcq">{i18n.translate("questions.mcq")}</SelectItem>
                      <SelectItem value="short">{i18n.translate("questions.short")}</SelectItem>
                      <SelectItem value="long">{i18n.translate("questions.long")}</SelectItem>
                      <SelectItem value="fill">{i18n.translate("questions.fill")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="difficulty"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{i18n.translate("questions.difficulty")} *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-question-difficulty">
                        <SelectValue placeholder="Select Difficulty" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="easy">{i18n.translate("questions.easy")}</SelectItem>
                      <SelectItem value="medium">{i18n.translate("questions.medium")}</SelectItem>
                      <SelectItem value="hard">{i18n.translate("questions.hard")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="marks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{i18n.translate("questions.marks")}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                      placeholder="Enter marks"
                      data-testid="input-question-marks"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{i18n.translate("questions.language")}</FormLabel>
                  <Select onValueChange={(value: Language) => {
                    field.onChange(value);
                    handleLanguageChange(value);
                  }} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-question-language">
                        <SelectValue placeholder="Select Language" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="ur">Urdu</SelectItem>
                      <SelectItem value="ar">Arabic</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Question Text */}
          <FormField
            control={form.control}
            name="questionText"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{i18n.translate("questions.questionText")} *</FormLabel>
                <FormControl>
                  <Textarea
                    value={(field.value as Record<string, string>)?.[selectedLanguage] || ""}
                    onChange={(e) => {
                      const currentValue = field.value as Record<string, string> || {};
                      field.onChange({
                        ...currentValue,
                        [selectedLanguage]: e.target.value,
                      });
                    }}
                    placeholder={
                      selectedLanguage === "en" ? "Enter your question here..." :
                      selectedLanguage === "ur" ? "یہاں اپنا سوال درج کریں..." :
                      "أدخل سؤالك هنا..."
                    }
                    rows={4}
                    dir={getTextDirection(selectedLanguage)}
                    className={getFontClass(selectedLanguage)}
                    data-testid="textarea-question-text"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* MCQ Options */}
          {questionType === "mcq" && (
            <div>
              <Label className="text-sm font-medium text-text-primary mb-4 block">
                {i18n.translate("questions.options")}
              </Label>
              <div className="space-y-3">
                {["A", "B", "C", "D"].map((option) => (
                  <div key={option} className="flex items-center space-x-3">
                    <FormField
                      control={form.control}
                      name="correctOption"
                      render={({ field }) => (
                        <RadioGroup
                          value={field.value}
                          onValueChange={field.onChange}
                          className="flex"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value={option.toLowerCase()} />
                          </div>
                        </RadioGroup>
                      )}
                    />
                    <span className="text-sm font-medium w-6">{option}.</span>
                    <FormField
                      control={form.control}
                      name={`option${option}` as keyof QuestionFormData}
                      render={({ field }) => (
                        <FormControl>
                          <Input
                            {...field}
                            className="flex-1"
                            placeholder={`Option ${option}`}
                            dir={getTextDirection(selectedLanguage)}
                            data-testid={`input-option-${option.toLowerCase()}`}
                          />
                        </FormControl>
                      )}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Answer for non-MCQ questions */}
          {questionType !== "mcq" && (
            <FormField
              control={form.control}
              name="correctAnswer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sample Answer (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Provide a sample answer or key points..."
                      rows={3}
                      dir={getTextDirection(selectedLanguage)}
                      className={getFontClass(selectedLanguage)}
                      data-testid="textarea-correct-answer"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Explanation */}
          <FormField
            control={form.control}
            name="explanation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{i18n.translate("questions.explanation")} (Optional)</FormLabel>
                <FormControl>
                  <Textarea
                    value={(field.value as Record<string, string>)?.[selectedLanguage] || ""}
                    onChange={(e) => {
                      const currentValue = field.value as Record<string, string> || {};
                      field.onChange({
                        ...currentValue,
                        [selectedLanguage]: e.target.value,
                      });
                    }}
                    placeholder="Provide explanation for the correct answer..."
                    rows={3}
                    dir={getTextDirection(selectedLanguage)}
                    className={getFontClass(selectedLanguage)}
                    data-testid="textarea-explanation"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              data-testid="button-cancel-question"
            >
              {i18n.translate("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={createQuestionMutation.isPending}
              className="bg-primary text-white hover:bg-blue-700"
              data-testid="button-save-question"
            >
              {createQuestionMutation.isPending 
                ? "Saving..." 
                : question 
                  ? "Update Question" 
                  : i18n.translate("questions.addQuestion")
              }
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
