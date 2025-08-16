import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateToken, authenticateToken, requireRole, type AuthRequest } from "./middleware/auth";
import { insertUserSchema, insertQuestionSchema, insertPaperSchema, insertApprovalSchema } from "@shared/schema";
import { docxGenerator } from "./utils/docx-generator";
import bcrypt from "bcryptjs";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(["admin", "teacher", "school_head"]),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password, role } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (user.role !== role) {
        return res.status(401).json({ message: "Invalid role" });
      }

      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      });

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          department: user.department,
          school: user.school,
        },
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res) => {
    const user = await storage.getUser(req.user!.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department,
      school: user.school,
    });
  });

  // User management routes
  app.get("/api/users", authenticateToken, requireRole("admin"), async (req, res) => {
    const users = await storage.getAllUsers();
    const safeUsers = users.map(({ password, ...user }) => user);
    res.json(safeUsers);
  });

  app.post("/api/users", authenticateToken, requireRole("admin"), async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      const { password, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.put("/api/users/:id", authenticateToken, requireRole("admin"), async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      if (updates.password) {
        updates.password = await bcrypt.hash(updates.password, 10);
      }

      const user = await storage.updateUser(id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Subject routes
  app.get("/api/subjects", authenticateToken, async (req, res) => {
    const subjects = await storage.getAllSubjects();
    res.json(subjects);
  });

  app.post("/api/subjects", authenticateToken, requireRole("admin"), async (req, res) => {
    try {
      const subjectData = req.body;
      const subject = await storage.createSubject(subjectData);
      res.status(201).json(subject);
    } catch (error) {
      res.status(400).json({ message: "Invalid subject data" });
    }
  });

  // Question routes
  app.get("/api/questions", authenticateToken, async (req, res) => {
    const { subjectId, grade, difficulty, language, questionType } = req.query;
    const filters: any = {};
    
    if (subjectId) filters.subjectId = subjectId;
    if (grade) filters.grade = parseInt(grade as string);
    if (difficulty) filters.difficulty = difficulty;
    if (language) filters.language = language;
    if (questionType) filters.questionType = questionType;

    const questions = await storage.getQuestions(filters);
    res.json(questions);
  });

  app.get("/api/questions/:id", authenticateToken, async (req, res) => {
    const question = await storage.getQuestion(req.params.id);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }
    res.json(question);
  });

  app.post("/api/questions", authenticateToken, requireRole("teacher", "admin"), async (req: AuthRequest, res) => {
    try {
      const questionData = insertQuestionSchema.parse({
        ...req.body,
        createdBy: req.user!.id,
      });
      const question = await storage.createQuestion(questionData);
      res.status(201).json(question);
    } catch (error) {
      res.status(400).json({ message: "Invalid question data" });
    }
  });

  app.put("/api/questions/:id", authenticateToken, requireRole("teacher", "admin"), async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const question = await storage.updateQuestion(id, updates);
      
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }

      res.json(question);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  app.delete("/api/questions/:id", authenticateToken, requireRole("teacher", "admin"), async (req, res) => {
    const deleted = await storage.deleteQuestion(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Question not found" });
    }
    res.status(204).send();
  });

  // Paper routes
  app.get("/api/papers", authenticateToken, async (req, res) => {
    const { status, subjectId, grade, createdBy } = req.query;
    const filters: any = {};
    
    if (status) filters.status = status;
    if (subjectId) filters.subjectId = subjectId;
    if (grade) filters.grade = parseInt(grade as string);
    if (createdBy) filters.createdBy = createdBy;

    const papers = await storage.getPapers(filters);
    res.json(papers);
  });

  app.get("/api/papers/:id", authenticateToken, async (req, res) => {
    const paper = await storage.getPaper(req.params.id);
    if (!paper) {
      return res.status(404).json({ message: "Paper not found" });
    }
    res.json(paper);
  });

  app.post("/api/papers", authenticateToken, requireRole("teacher", "admin"), async (req: AuthRequest, res) => {
    try {
      const paperData = insertPaperSchema.parse({
        ...req.body,
        createdBy: req.user!.id,
      });
      const paper = await storage.createPaper(paperData);
      res.status(201).json(paper);
    } catch (error) {
      res.status(400).json({ message: "Invalid paper data" });
    }
  });

  app.put("/api/papers/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const paper = await storage.updatePaper(id, updates);
      
      if (!paper) {
        return res.status(404).json({ message: "Paper not found" });
      }

      res.json(paper);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Paper export routes
  app.get("/api/papers/:id/export/docx", authenticateToken, async (req, res) => {
    try {
      const paper = await storage.getPaper(req.params.id);
      if (!paper) {
        return res.status(404).json({ message: "Paper not found" });
      }

      const questionIds = paper.selectedQuestions as string[];
      const questions = await Promise.all(
        questionIds.map(id => storage.getQuestion(id))
      );
      const validQuestions = questions.filter(Boolean) as any[];

      const docxBuffer = await docxGenerator.generatePaper(paper, validQuestions);

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', `attachment; filename="${paper.title}.docx"`);
      res.send(docxBuffer);
    } catch (error) {
      res.status(500).json({ message: "Export failed" });
    }
  });

  // Approval routes
  app.get("/api/approvals", authenticateToken, async (req, res) => {
    const { status, reviewerId, paperId } = req.query;
    const filters: any = {};
    
    if (status) filters.status = status;
    if (reviewerId) filters.reviewerId = reviewerId;
    if (paperId) filters.paperId = paperId;

    const approvals = await storage.getApprovals(filters);
    res.json(approvals);
  });

  app.post("/api/approvals", authenticateToken, requireRole("school_head", "admin"), async (req: AuthRequest, res) => {
    try {
      const approvalData = insertApprovalSchema.parse({
        ...req.body,
        reviewerId: req.user!.id,
      });
      const approval = await storage.createApproval(approvalData);
      
      // Update paper status based on approval
      if (approval.status === "approved" || approval.status === "rejected") {
        await storage.updatePaper(approval.paperId!, { status: approval.status });
      }

      res.status(201).json(approval);
    } catch (error) {
      res.status(400).json({ message: "Invalid approval data" });
    }
  });

  // Stats route
  app.get("/api/stats", authenticateToken, async (req: AuthRequest, res) => {
    const userId = req.user!.role === "teacher" ? req.user!.id : undefined;
    const stats = await storage.getStats(userId);
    res.json(stats);
  });

  // Collaboration routes
  app.get("/api/papers/:id/collaborations", authenticateToken, async (req, res) => {
    const collaborations = await storage.getCollaborations(req.params.id);
    res.json(collaborations);
  });

  app.post("/api/papers/:id/collaborations", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { userId, permission } = req.body;
      const collaboration = await storage.addCollaboration({
        paperId: req.params.id,
        userId,
        permission,
        invitedBy: req.user!.id,
      });
      res.status(201).json(collaboration);
    } catch (error) {
      res.status(400).json({ message: "Invalid collaboration data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
