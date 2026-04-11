import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import fs from "fs";
import path from "path";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // SEEDING LOGIC
  const questionCount = await storage.countQuestions();
  if (questionCount === 0) {
    console.log("Seeding questions...");
    const filePath = path.join(process.cwd(), "attached_assets", "Pasted-Write-a-website-script-a-website-for-online-quiz-use-th_1768768405908.txt");
    
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      
      // Clean up the initial prompt if present
      let cleanContent = content;
      
      // Split by any newline character including Unicode Line Separator (U+2028)
      // The file seems to have one question per line (or uses U+2028 for internal breaks?)
      // Let's split by standard newlines first.
      
      const lines = cleanContent.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
      const parsedQuestions = [];
      
      console.log(`Processing ${lines.length} lines.`);
      
      for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        
        // Remove the prompt from the first line if present
        if (i === 0 && line.includes("use this “")) {
           line = line.split("use this “")[1];
        }

        // The line contains: "Question Text... A. ... B. ... C. ... D. ... Answer: X"
        // Note: The internal separators might be U+2028 (Line Separator) or just spaces.
        // We should replace U+2028 with spaces or standardizes it.
        line = line.replace(/\u2028/g, " "); 
        
        // Extract Answer
        const answerMatch = line.match(/Answer:\s*([A-D])/i);
        if (!answerMatch) {
          console.log(`Line ${i+1}: No answer found. Skipping.`);
          continue;
        }
        
        const correctOption = answerMatch[1].toUpperCase();
        
        // Remove Answer part from line to process the rest
        const textWithoutAnswer = line.substring(0, answerMatch.index).trim();
        
        // Split by Options
        // We look for " D. ", " C. ", " B. ", " A. "
        // We must do it in reverse order or use a robust regex split.
        
        // Let's try to find the indices of "A. ", "B. ", "C. ", "D. "
        // Note: Some might be "A " without dot? The snippet shows "A. ".
        
        const idxD = textWithoutAnswer.lastIndexOf("D. ");
        const idxC = textWithoutAnswer.lastIndexOf("C. ");
        const idxB = textWithoutAnswer.lastIndexOf("B. ");
        const idxA = textWithoutAnswer.lastIndexOf("A. ");
        
        if (idxA > -1 && idxB > idxA && idxC > idxB && idxD > idxC) {
           const questionText = textWithoutAnswer.substring(0, idxA).trim();
           const optA = textWithoutAnswer.substring(idxA + 2, idxB).trim(); // +2 for "A."
           const optB = textWithoutAnswer.substring(idxB + 2, idxC).trim();
           const optC = textWithoutAnswer.substring(idxC + 2, idxD).trim();
           const optD = textWithoutAnswer.substring(idxD + 2).trim();
           
           parsedQuestions.push({
             questionText,
             options: { A: optA, B: optB, C: optC, D: optD },
             correctOption
           });
        } else {
           // Maybe spaces instead of dots? Or "A "
           console.log(`Line ${i+1}: Could not parse options. A:${idxA} B:${idxB} C:${idxC} D:${idxD}`);
        }
      }
      
      console.log(`Parsed ${parsedQuestions.length} questions.`);
      await storage.seedQuestions(parsedQuestions);
    } else {
      console.error("Attached file not found for seeding!");
    }
  }

  // API ROUTES
  app.get(api.questions.list.path, async (req, res) => {
    const questions = await storage.getAllQuestions();
    // Hide correct option
    const safeQuestions = questions.map(q => ({
      id: q.id,
      questionText: q.questionText,
      options: q.options as Record<string, string>,
    }));
    res.json(safeQuestions);
  });

  app.post(api.results.submit.path, async (req, res) => {
    try {
      const input = api.results.submit.input.parse(req.body);
      const allQuestions = await storage.getAllQuestions();
      
      let score = 0;
      const details = [];
      
      for (const q of allQuestions) {
        const userAnswer = input.answers[String(q.id)];
        const isCorrect = userAnswer === q.correctOption;
        if (isCorrect) score++;
        
        details.push({
          questionId: q.id,
          questionText: q.questionText,
          options: q.options as Record<string, string>,
          correct: isCorrect,
          userAnswer: userAnswer,
          correctAnswer: q.correctOption,
        });
      }
      
      const result = await storage.createResult({
        studentName: input.studentName,
        score,
        totalQuestions: allQuestions.length,
        answers: input.answers,
      });
      
      res.json({
        score,
        total: allQuestions.length,
        id: result.id,
        details
      });
      
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  return httpServer;
}
