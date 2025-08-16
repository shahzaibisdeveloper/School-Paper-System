import { Language } from "@shared/schema";

export interface TranslationStrings {
  [key: string]: string | TranslationStrings;
}

export const translations: Record<Language, TranslationStrings> = {
  en: {
    common: {
      login: "Login",
      logout: "Logout",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      add: "Add",
      search: "Search",
      loading: "Loading...",
      error: "Error",
      success: "Success",
      confirm: "Confirm",
      yes: "Yes",
      no: "No",
    },
    navigation: {
      dashboard: "Dashboard",
      questionBank: "Question Bank",
      generatePaper: "Generate Paper",
      approvals: "Approvals",
      userManagement: "User Management",
      settings: "Settings",
    },
    auth: {
      email: "Email",
      password: "Password",
      role: "Role",
      signIn: "Sign In",
      forgotPassword: "Forgot password?",
      invalidCredentials: "Invalid credentials",
    },
    dashboard: {
      totalQuestions: "Total Questions",
      papersGenerated: "Papers Generated",
      pendingApprovals: "Pending Approvals",
      activeTeachers: "Active Teachers",
      recentActivity: "Recent Activity",
      questionsBySubject: "Questions by Subject",
    },
    questions: {
      title: "Question Bank",
      subtitle: "Manage your question repository",
      addQuestion: "Add Question",
      questionText: "Question Text",
      questionType: "Question Type",
      subject: "Subject",
      grade: "Grade",
      difficulty: "Difficulty",
      marks: "Marks",
      language: "Language",
      options: "Answer Options",
      explanation: "Explanation",
      mcq: "Multiple Choice",
      short: "Short Answer",
      long: "Long Answer",
      fill: "Fill in the Blanks",
      easy: "Easy",
      medium: "Medium",
      hard: "Hard",
    },
    papers: {
      title: "Generate Question Paper",
      subtitle: "Create customized question papers with intelligent selection",
      paperTitle: "Paper Title",
      examType: "Exam Type",
      duration: "Duration (Minutes)",
      totalMarks: "Total Marks",
      examDate: "Date",
      generatePaper: "Generate Paper",
      saveDraft: "Save Draft",
      export: "Export",
      exportWord: "Export to Word",
      exportPdf: "Export to PDF",
    },
    approvals: {
      title: "Approval Workflow",
      subtitle: "Review and approve question papers",
      pendingReview: "Pending Review",
      approvedToday: "Approved Today",
      revisionRequired: "Revision Required",
      review: "Review",
      approve: "Approve",
      reject: "Reject",
      quickApprove: "Quick Approve",
      feedback: "Feedback",
    },
  },
  ur: {
    common: {
      login: "لاگ ان",
      logout: "لاگ آؤٹ",
      save: "محفوظ کریں",
      cancel: "منسوخ",
      delete: "حذف کریں",
      edit: "ترمیم",
      add: "شامل کریں",
      search: "تلاش",
      loading: "لوڈ ہو رہا ہے...",
      error: "خرابی",
      success: "کامیابی",
      confirm: "تصدیق",
      yes: "ہاں",
      no: "نہیں",
    },
    navigation: {
      dashboard: "ڈیش بورڈ",
      questionBank: "سوالات کا ذخیرہ",
      generatePaper: "پرچہ تیار کریں",
      approvals: "منظوریاں",
      userManagement: "صارف کا انتظام",
      settings: "ترتیبات",
    },
    auth: {
      email: "ای میل",
      password: "پاس ورڈ",
      role: "کردار",
      signIn: "سائن ان",
      forgotPassword: "پاس ورڈ بھول گئے؟",
      invalidCredentials: "غلط تفصیلات",
    },
    dashboard: {
      totalQuestions: "کل سوالات",
      papersGenerated: "تیار شدہ پرچے",
      pendingApprovals: "زیر التوا منظوریاں",
      activeTeachers: "فعال اساتذہ",
      recentActivity: "حالیہ سرگرمی",
      questionsBySubject: "مضمون کے مطابق سوالات",
    },
    questions: {
      title: "سوالات کا ذخیرہ",
      subtitle: "اپنے سوالات کے ذخیرے کا انتظام کریں",
      addQuestion: "سوال شامل کریں",
      questionText: "سوال کا متن",
      questionType: "سوال کی قسم",
      subject: "مضمون",
      grade: "کلاس",
      difficulty: "دشواری",
      marks: "نمبر",
      language: "زبان",
      options: "جوابات کے اختیارات",
      explanation: "وضاحت",
      mcq: "کثیر الاختیاری",
      short: "مختصر جواب",
      long: "تفصیلی جواب",
      fill: "خالی جگہ بھریں",
      easy: "آسان",
      medium: "درمیانہ",
      hard: "مشکل",
    },
    papers: {
      title: "سوالی پرچہ تیار کریں",
      subtitle: "ذہین انتخاب کے ساتھ حسب ضرورت سوالی پرچے بنائیں",
      paperTitle: "پرچے کا عنوان",
      examType: "امتحان کی قسم",
      duration: "دورانیہ (منٹ)",
      totalMarks: "کل نمبر",
      examDate: "تاریخ",
      generatePaper: "پرچہ تیار کریں",
      saveDraft: "مسودہ محفوظ کریں",
      export: "ایکسپورٹ",
      exportWord: "ورڈ میں ایکسپورٹ",
      exportPdf: "پی ڈی ایف میں ایکسپورٹ",
    },
    approvals: {
      title: "منظوری کا عمل",
      subtitle: "سوالی پرچوں کا جائزہ لیں اور منظور کریں",
      pendingReview: "زیر التوا جائزہ",
      approvedToday: "آج منظور شدہ",
      revisionRequired: "تبدیلی درکار",
      review: "جائزہ",
      approve: "منظور",
      reject: "مسترد",
      quickApprove: "فوری منظوری",
      feedback: "رائے",
    },
  },
  ar: {
    common: {
      login: "تسجيل الدخول",
      logout: "تسجيل الخروج",
      save: "حفظ",
      cancel: "إلغاء",
      delete: "حذف",
      edit: "تحرير",
      add: "إضافة",
      search: "بحث",
      loading: "جاري التحميل...",
      error: "خطأ",
      success: "نجح",
      confirm: "تأكيد",
      yes: "نعم",
      no: "لا",
    },
    navigation: {
      dashboard: "لوحة التحكم",
      questionBank: "بنك الأسئلة",
      generatePaper: "إنشاء ورقة امتحان",
      approvals: "الموافقات",
      userManagement: "إدارة المستخدمين",
      settings: "الإعدادات",
    },
    auth: {
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      role: "الدور",
      signIn: "تسجيل الدخول",
      forgotPassword: "نسيت كلمة المرور؟",
      invalidCredentials: "بيانات اعتماد غير صالحة",
    },
    dashboard: {
      totalQuestions: "إجمالي الأسئلة",
      papersGenerated: "الأوراق المُنشأة",
      pendingApprovals: "الموافقات المعلقة",
      activeTeachers: "المعلمون النشطون",
      recentActivity: "النشاط الأخير",
      questionsBySubject: "الأسئلة حسب المادة",
    },
    questions: {
      title: "بنك الأسئلة",
      subtitle: "إدارة مستودع الأسئلة الخاص بك",
      addQuestion: "إضافة سؤال",
      questionText: "نص السؤال",
      questionType: "نوع السؤال",
      subject: "المادة",
      grade: "الصف",
      difficulty: "الصعوبة",
      marks: "الدرجات",
      language: "اللغة",
      options: "خيارات الإجابة",
      explanation: "الشرح",
      mcq: "اختيار متعدد",
      short: "إجابة قصيرة",
      long: "إجابة طويلة",
      fill: "ملء الفراغات",
      easy: "سهل",
      medium: "متوسط",
      hard: "صعب",
    },
    papers: {
      title: "إنشاء ورقة امتحان",
      subtitle: "إنشاء أوراق امتحان مخصصة مع اختيار ذكي",
      paperTitle: "عنوان الورقة",
      examType: "نوع الامتحان",
      duration: "المدة (بالدقائق)",
      totalMarks: "إجمالي الدرجات",
      examDate: "التاريخ",
      generatePaper: "إنشاء الورقة",
      saveDraft: "حفظ كمسودة",
      export: "تصدير",
      exportWord: "تصدير إلى وورد",
      exportPdf: "تصدير إلى PDF",
    },
    approvals: {
      title: "سير عمل الموافقة",
      subtitle: "مراجعة والموافقة على أوراق الامتحان",
      pendingReview: "قيد المراجعة",
      approvedToday: "مُوافق عليه اليوم",
      revisionRequired: "مطلوب مراجعة",
      review: "مراجعة",
      approve: "موافقة",
      reject: "رفض",
      quickApprove: "موافقة سريعة",
      feedback: "التعليقات",
    },
  },
};

export class I18nService {
  private currentLanguage: Language = "en";

  setLanguage(language: Language) {
    this.currentLanguage = language;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" || language === "ur" ? "rtl" : "ltr";
    
    // Store in localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("language", language);
    }
  }

  getLanguage(): Language {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("language") as Language;
      if (stored && ["en", "ur", "ar"].includes(stored)) {
        this.currentLanguage = stored;
      }
    }
    return this.currentLanguage;
  }

  translate(key: string): string {
    const keys = key.split(".");
    let current: any = translations[this.currentLanguage];

    for (const k of keys) {
      if (current && typeof current === "object" && k in current) {
        current = current[k];
      } else {
        // Fallback to English
        current = translations.en;
        for (const fallbackKey of keys) {
          if (current && typeof current === "object" && fallbackKey in current) {
            current = current[fallbackKey];
          } else {
            return key; // Return key if not found
          }
        }
        break;
      }
    }

    return typeof current === "string" ? current : key;
  }

  isRTL(): boolean {
    return this.currentLanguage === "ar" || this.currentLanguage === "ur";
  }
}

export const i18n = new I18nService();
