import {
  type User,
  type InsertUser,
  type Subject,
  type InsertSubject,
  type Question,
  type InsertQuestion,
  type Paper,
  type InsertPaper,
  type Approval,
  type InsertApproval,
  type Collaboration,
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;

  // Subjects
  getSubject(id: string): Promise<Subject | undefined>;
  getAllSubjects(): Promise<Subject[]>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  updateSubject(id: string, updates: Partial<Subject>): Promise<Subject | undefined>;
  deleteSubject(id: string): Promise<boolean>;

  // Questions
  getQuestion(id: string): Promise<Question | undefined>;
  getQuestions(filters?: Partial<Question>): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  updateQuestion(id: string, updates: Partial<Question>): Promise<Question | undefined>;
  deleteQuestion(id: string): Promise<boolean>;

  // Papers
  getPaper(id: string): Promise<Paper | undefined>;
  getPapers(filters?: Partial<Paper>): Promise<Paper[]>;
  createPaper(paper: InsertPaper): Promise<Paper>;
  updatePaper(id: string, updates: Partial<Paper>): Promise<Paper | undefined>;
  deletePaper(id: string): Promise<boolean>;

  // Approvals
  getApproval(id: string): Promise<Approval | undefined>;
  getApprovals(filters?: Partial<Approval>): Promise<Approval[]>;
  createApproval(approval: InsertApproval): Promise<Approval>;
  updateApproval(id: string, updates: Partial<Approval>): Promise<Approval | undefined>;

  // Collaborations
  getCollaborations(paperId: string): Promise<Collaboration[]>;
  addCollaboration(collaboration: Omit<Collaboration, "id" | "createdAt">): Promise<Collaboration>;
  removeCollaboration(id: string): Promise<boolean>;

  // Stats
  getStats(userId?: string): Promise<{
    totalQuestions: number;
    papersGenerated: number;
    pendingApprovals: number;
    activeTeachers: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private subjects: Map<string, Subject> = new Map();
  private questions: Map<string, Question> = new Map();
  private papers: Map<string, Paper> = new Map();
  private approvals: Map<string, Approval> = new Map();
  private collaborations: Map<string, Collaboration> = new Map();

  constructor() {
    this.initializeData();
  }

  private async initializeData() {
    // Create demo users
    const adminPassword = await bcrypt.hash("admin123", 10);
    const teacherPassword = await bcrypt.hash("teacher123", 10);
    const headPassword = await bcrypt.hash("head123", 10);

    const admin: User = {
      id: randomUUID(),
      email: "admin@school.edu",
      password: adminPassword,
      name: "System Administrator",
      role: "admin",
      department: "Administration",
      school: "Demo School",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(admin.id, admin);

    const teacher: User = {
      id: randomUUID(),
      email: "teacher@school.edu",
      password: teacherPassword,
      name: "John Smith",
      role: "teacher",
      department: "Mathematics",
      school: "Demo School",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(teacher.id, teacher);

    const schoolHead: User = {
      id: randomUUID(),
      email: "head@school.edu",
      password: headPassword,
      name: "Dr. Sarah Johnson",
      role: "school_head",
      department: "Administration",
      school: "Demo School",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(schoolHead.id, schoolHead);

    // Create subjects
    const subjects = [
      { name: "Mathematics", code: "MATH", department: "Science" },
      { name: "Physics", code: "PHYS", department: "Science" },
      { name: "Chemistry", code: "CHEM", department: "Science" },
      { name: "Biology", code: "BIO", department: "Science" },
      { name: "English", code: "ENG", department: "Languages" },
      { name: "Urdu", code: "URD", department: "Languages" },
      { name: "Islamic Studies", code: "ISL", department: "Religious Studies" },
    ];

    const subjectEntities: Subject[] = [];
    subjects.forEach((subject) => {
      const subjectEntity: Subject = {
        id: randomUUID(),
        ...subject,
        createdAt: new Date(),
      };
      this.subjects.set(subjectEntity.id, subjectEntity);
      subjectEntities.push(subjectEntity);
    });

    // Create sample questions
    const mathSubject = subjectEntities.find(s => s.code === "MATH")!;
    const physicsSubject = subjectEntities.find(s => s.code === "PHYS")!;
    const urduSubject = subjectEntities.find(s => s.code === "URD")!;

    const sampleQuestions: Omit<Question, "id" | "createdAt" | "updatedAt">[] = [
      {
        subjectId: mathSubject.id,
        grade: "10",
        questionType: "mcq",
        difficulty: "easy",
        marks: 1,
        language: "en",
        questionText: {
          en: "What is 2 + 2?",
          ur: "2 + 2 کیا ہے؟",
          ar: "ما هو 2 + 2؟"
        },
        options: {
          a: "3",
          b: "4",
          c: "5",
          d: "6"
        },
        correctAnswer: "b",
        createdBy: teacher.id,
        lastModifiedBy: teacher.id,
        tags: ["arithmetic", "addition"]
      },
      {
        subjectId: mathSubject.id,
        grade: "10",
        questionType: "short",
        difficulty: "medium",
        marks: 3,
        language: "en",
        questionText: {
          en: "Solve the quadratic equation: x² - 5x + 6 = 0",
          ur: "مربع مساوات حل کریں: x² - 5x + 6 = 0",
          ar: "حل المعادلة التربيعية: x² - 5x + 6 = 0"
        },
        correctAnswer: "x = 2 or x = 3",
        createdBy: teacher.id,
        lastModifiedBy: teacher.id,
        tags: ["algebra", "quadratic"]
      },
      {
        subjectId: physicsSubject.id,
        grade: "11",
        questionType: "mcq",
        difficulty: "medium",
        marks: 2,
        language: "en",
        questionText: {
          en: "What is the unit of force?",
          ur: "قوت کی اکائی کیا ہے؟",
          ar: "ما هي وحدة القوة؟"
        },
        options: {
          a: "Joule",
          b: "Newton",
          c: "Watt",
          d: "Pascal"
        },
        correctAnswer: "b",
        createdBy: teacher.id,
        lastModifiedBy: teacher.id,
        tags: ["mechanics", "units"]
      },
      {
        subjectId: urduSubject.id,
        grade: "9",
        questionType: "long",
        difficulty: "hard",
        marks: 10,
        language: "ur",
        questionText: {
          en: "Write an essay on the importance of education in society.",
          ur: "معاشرے میں تعلیم کی اہمیت پر مضمون لکھیں۔",
          ar: "اكتب مقالاً عن أهمية التعليم في المجتمع."
        },
        createdBy: teacher.id,
        lastModifiedBy: teacher.id,
        tags: ["essay", "education", "society"]
      },
      {
        subjectId: mathSubject.id,
        grade: "12",
        questionType: "fill",
        difficulty: "easy",
        marks: 1,
        language: "en",
        questionText: {
          en: "The derivative of x² is ____.",
          ur: "x² کا مشتق ____ ہے۔",
          ar: "مشتقة x² هي ____."
        },
        correctAnswer: "2x",
        createdBy: teacher.id,
        lastModifiedBy: teacher.id,
        tags: ["calculus", "derivatives"]
      }
    ];

    sampleQuestions.forEach(question => {
      const questionEntity: Question = {
        id: randomUUID(),
        ...question,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.questions.set(questionEntity.id, questionEntity);
    });

    // Create sample papers
    const samplePaper: Paper = {
      id: randomUUID(),
      title: "Mathematics Final Exam",
      subjectId: mathSubject.id,
      grade: "10",
      duration: 120,
      totalMarks: 50,
      language: "en",
      instructions: {
        en: "Answer all questions. Show your work clearly.",
        ur: "تمام سوالات کے جواب دیں۔ اپنا کام صاف طور پر دکھائیں۔",
        ar: "أجب على جميع الأسئلة. أظهر عملك بوضوح."
      },
      questionIds: Array.from(this.questions.values())
        .filter(q => q.subjectId === mathSubject.id)
        .map(q => q.id),
      createdBy: teacher.id,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.papers.set(samplePaper.id, samplePaper);

    // Create sample approval
    const sampleApproval: Approval = {
      id: randomUUID(),
      paperId: samplePaper.id,
      reviewerId: schoolHead.id,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.approvals.set(sampleApproval.id, sampleApproval);
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user: User = {
      ...insertUser,
      id: randomUUID(),
      password: hashedPassword,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Subjects
  async getSubject(id: string): Promise<Subject | undefined> {
    return this.subjects.get(id);
  }

  async getAllSubjects(): Promise<Subject[]> {
    return Array.from(this.subjects.values());
  }

  async createSubject(insertSubject: InsertSubject): Promise<Subject> {
    const subject: Subject = {
      ...insertSubject,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.subjects.set(subject.id, subject);
    return subject;
  }

  async updateSubject(id: string, updates: Partial<Subject>): Promise<Subject | undefined> {
    const subject = this.subjects.get(id);
    if (!subject) return undefined;

    const updatedSubject = { ...subject, ...updates };
    this.subjects.set(id, updatedSubject);
    return updatedSubject;
  }

  async deleteSubject(id: string): Promise<boolean> {
    return this.subjects.delete(id);
  }

  // Questions
  async getQuestion(id: string): Promise<Question | undefined> {
    return this.questions.get(id);
  }

  async getQuestions(filters?: Partial<Question>): Promise<Question[]> {
    let questions = Array.from(this.questions.values());

    if (filters) {
      questions = questions.filter((question) => {
        return Object.entries(filters).every(([key, value]) => {
          if (value === undefined) return true;
          return question[key as keyof Question] === value;
        });
      });
    }

    return questions;
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const question: Question = {
      ...insertQuestion,
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.questions.set(question.id, question);
    return question;
  }

  async updateQuestion(id: string, updates: Partial<Question>): Promise<Question | undefined> {
    const question = this.questions.get(id);
    if (!question) return undefined;

    const updatedQuestion = { ...question, ...updates, updatedAt: new Date() };
    this.questions.set(id, updatedQuestion);
    return updatedQuestion;
  }

  async deleteQuestion(id: string): Promise<boolean> {
    return this.questions.delete(id);
  }

  // Papers
  async getPaper(id: string): Promise<Paper | undefined> {
    return this.papers.get(id);
  }

  async getPapers(filters?: Partial<Paper>): Promise<Paper[]> {
    let papers = Array.from(this.papers.values());

    if (filters) {
      papers = papers.filter((paper) => {
        return Object.entries(filters).every(([key, value]) => {
          if (value === undefined) return true;
          return paper[key as keyof Paper] === value;
        });
      });
    }

    return papers;
  }

  async createPaper(insertPaper: InsertPaper): Promise<Paper> {
    const paper: Paper = {
      ...insertPaper,
      id: randomUUID(),
      status: "draft",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.papers.set(paper.id, paper);
    return paper;
  }

  async updatePaper(id: string, updates: Partial<Paper>): Promise<Paper | undefined> {
    const paper = this.papers.get(id);
    if (!paper) return undefined;

    const updatedPaper = { ...paper, ...updates, updatedAt: new Date() };
    this.papers.set(id, updatedPaper);
    return updatedPaper;
  }

  async deletePaper(id: string): Promise<boolean> {
    return this.papers.delete(id);
  }

  // Approvals
  async getApproval(id: string): Promise<Approval | undefined> {
    return this.approvals.get(id);
  }

  async getApprovals(filters?: Partial<Approval>): Promise<Approval[]> {
    let approvals = Array.from(this.approvals.values());

    if (filters) {
      approvals = approvals.filter((approval) => {
        return Object.entries(filters).every(([key, value]) => {
          if (value === undefined) return true;
          return approval[key as keyof Approval] === value;
        });
      });
    }

    return approvals;
  }

  async createApproval(insertApproval: InsertApproval): Promise<Approval> {
    const approval: Approval = {
      ...insertApproval,
      id: randomUUID(),
      reviewedAt: new Date(),
    };
    this.approvals.set(approval.id, approval);
    return approval;
  }

  async updateApproval(id: string, updates: Partial<Approval>): Promise<Approval | undefined> {
    const approval = this.approvals.get(id);
    if (!approval) return undefined;

    const updatedApproval = { ...approval, ...updates };
    this.approvals.set(id, updatedApproval);
    return updatedApproval;
  }

  // Collaborations
  async getCollaborations(paperId: string): Promise<Collaboration[]> {
    return Array.from(this.collaborations.values()).filter((collab) => collab.paperId === paperId);
  }

  async addCollaboration(collaboration: Omit<Collaboration, "id" | "createdAt">): Promise<Collaboration> {
    const newCollaboration: Collaboration = {
      ...collaboration,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.collaborations.set(newCollaboration.id, newCollaboration);
    return newCollaboration;
  }

  async removeCollaboration(id: string): Promise<boolean> {
    return this.collaborations.delete(id);
  }

  // Stats
  async getStats(userId?: string): Promise<{
    totalQuestions: number;
    papersGenerated: number;
    pendingApprovals: number;
    activeTeachers: number;
  }> {
    const questions = userId
      ? Array.from(this.questions.values()).filter((q) => q.createdBy === userId)
      : Array.from(this.questions.values());

    const papers = userId
      ? Array.from(this.papers.values()).filter((p) => p.createdBy === userId)
      : Array.from(this.papers.values());

    const pendingApprovals = Array.from(this.approvals.values()).filter(
      (a) => a.status === "pending"
    ).length;

    const activeTeachers = Array.from(this.users.values()).filter(
      (u) => u.role === "teacher" && u.isActive
    ).length;

    return {
      totalQuestions: questions.length,
      papersGenerated: papers.length,
      pendingApprovals,
      activeTeachers,
    };
  }
}

export const storage = new MemStorage();
