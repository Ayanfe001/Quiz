import { useQuery, useMutation } from "@tanstack/react-query";
import { api, type Question } from "@shared/routes";
import { z } from "zod";

// We need to define the response types manually since we can't import the inferred types easily 
// if they aren't exported from the route definition directly in a usable way for the frontend return type.
// However, we can use the Zod schemas from the api definition.

const questionSchema = z.object({
  id: z.number(),
  questionText: z.string(),
  options: z.record(z.string()),
});

type QuestionType = z.infer<typeof questionSchema>;

const resultDetailSchema = z.object({
  questionId: z.number(),
  questionText: z.string(),
  options: z.record(z.string()),
  correct: z.boolean(),
  userAnswer: z.string().optional(),
  correctAnswer: z.string(),
});

const submitResponseSchema = z.object({
  score: z.number(),
  total: z.number(),
  id: z.number(),
  details: z.array(resultDetailSchema)
});

export type QuizResult = z.infer<typeof submitResponseSchema>;

export function useQuestions() {
  return useQuery({
    queryKey: [api.questions.list.path],
    queryFn: async () => {
      const res = await fetch(api.questions.list.path);
      if (!res.ok) throw new Error("Failed to fetch questions");
      const data = await res.json();
      return z.array(questionSchema).parse(data);
    },
  });
}

export function useSubmitQuiz() {
  return useMutation({
    mutationFn: async (payload: { studentName: string; answers: Record<string, string> }) => {
      const res = await fetch(api.results.submit.path, {
        method: api.results.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) {
        throw new Error("Failed to submit quiz");
      }
      
      const data = await res.json();
      return submitResponseSchema.parse(data);
    },
  });
}
