import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";
import { Paper, Question } from "@shared/schema";

export class DocxGenerator {
  async generatePaper(paper: Paper, questions: Question[]): Promise<Buffer> {
    const doc = new Document({
      styles: {
        default: {
          document: {
            run: {
              font: "Times New Roman",
              size: 24,
            },
          },
        },
        paragraphStyles: [
          {
            id: "arabic",
            name: "Arabic",
            basedOn: "Normal",
            run: {
              font: "Traditional Arabic",
              size: 28,
              rightToLeft: true,
            },
            paragraph: {
              alignment: AlignmentType.RIGHT,
              rightToLeft: true,
            },
          },
          {
            id: "urdu",
            name: "Urdu",
            basedOn: "Normal",
            run: {
              font: "Jameel Noori Nastaleeq",
              size: 28,
              rightToLeft: true,
            },
            paragraph: {
              alignment: AlignmentType.RIGHT,
              rightToLeft: true,
            },
          },
        ],
      },
      sections: [
        {
          children: [
            // Header
            new Paragraph({
              text: paper.title,
              heading: HeadingLevel.TITLE,
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              children: [
                new TextRun(`Subject: ${paper.subjectId}`),
                new TextRun(`\tGrade: ${paper.grade}`),
                new TextRun(`\tTime: ${paper.duration} minutes`),
                new TextRun(`\tTotal Marks: ${paper.totalMarks}`),
              ],
              alignment: AlignmentType.JUSTIFIED,
            }),
            new Paragraph({ text: "" }), // Empty line
            
            // Instructions
            new Paragraph({
              text: "Instructions:",
              heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
              text: "1. Read all questions carefully before answering.",
            }),
            new Paragraph({
              text: "2. Answer all questions in the space provided.",
            }),
            new Paragraph({
              text: "3. Use black or blue ink only.",
            }),
            new Paragraph({ text: "" }), // Empty line

            // Questions
            ...this.generateQuestionParagraphs(questions, paper.language),
          ],
        },
      ],
    });

    return await Packer.toBuffer(doc);
  }

  private generateQuestionParagraphs(questions: Question[], primaryLanguage: string): Paragraph[] {
    const paragraphs: Paragraph[] = [];
    
    questions.forEach((question, index) => {
      const questionNumber = index + 1;
      const questionText = this.getQuestionText(question, primaryLanguage);
      const styleId = this.getStyleForLanguage(question.language);

      // Question number and text
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Q${questionNumber}. `,
              bold: true,
            }),
            new TextRun({
              text: questionText,
            }),
            new TextRun({
              text: ` (${question.marks} marks)`,
              bold: true,
            }),
          ],
          style: styleId,
        })
      );

      // MCQ options
      if (question.questionType === "mcq" && question.options) {
        const options = question.options as Record<string, string>;
        Object.entries(options).forEach(([key, value]) => {
          paragraphs.push(
            new Paragraph({
              text: `${key.toUpperCase()}. ${value}`,
              style: styleId,
              indent: { left: 720 }, // 0.5 inch indent
            })
          );
        });
      }

      // Answer space for non-MCQ questions
      if (question.questionType !== "mcq") {
        const lines = question.questionType === "long" ? 10 : 5;
        for (let i = 0; i < lines; i++) {
          paragraphs.push(
            new Paragraph({
              text: "_".repeat(80),
              spacing: { after: 200 },
            })
          );
        }
      }

      // Add space between questions
      paragraphs.push(new Paragraph({ text: "" }));
    });

    return paragraphs;
  }

  private getQuestionText(question: Question, primaryLanguage: string): string {
    const questionText = question.questionText as Record<string, string>;
    return questionText[primaryLanguage] || questionText.en || "Question text not available";
  }

  private getStyleForLanguage(language: string): string {
    switch (language) {
      case "ar":
        return "arabic";
      case "ur":
        return "urdu";
      default:
        return "Normal";
    }
  }
}

export const docxGenerator = new DocxGenerator();
