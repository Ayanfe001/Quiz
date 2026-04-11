import { Header } from "@/components/Header";
import type { QuizResult } from "@/hooks/use-quiz";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Home, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export function ResultsView({ result }: { result: QuizResult }) {
  const [, setLocation] = useLocation();
  const percentage = Math.round((result.score / result.total) * 100);
  
  // Determine grade/color
  let gradeColor = "text-red-500";
  let gradeBg = "bg-red-500/10";
  let gradeMessage = "Keep practicing!";
  
  if (percentage >= 70) {
    gradeColor = "text-green-500";
    gradeBg = "bg-green-500/10";
    gradeMessage = "Excellent Work!";
  } else if (percentage >= 50) {
    gradeColor = "text-yellow-500";
    gradeBg = "bg-yellow-500/10";
    gradeMessage = "Good Effort!";
  }

  return (
    <div className="min-h-screen bg-background pb-12">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Score Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-card rounded-3xl p-8 border border-border shadow-xl text-center mb-12 relative overflow-hidden"
        >
          <div className={cn("absolute top-0 left-0 w-full h-2", gradeBg.replace("/10", ""))} />
          
          <div className="flex flex-col items-center gap-4 relative z-10">
            <div className={cn("w-20 h-20 rounded-full flex items-center justify-center mb-2", gradeBg)}>
              <Trophy className={cn("w-10 h-10", gradeColor)} />
            </div>
            
            <h2 className="text-3xl font-bold">{gradeMessage}</h2>
            
            <div className="flex items-baseline gap-2">
              <span className={cn("text-6xl font-black tracking-tighter", gradeColor)}>
                {result.score}
              </span>
              <span className="text-2xl text-muted-foreground font-medium">
                / {result.total}
              </span>
            </div>
            
            <p className="text-muted-foreground">
              You scored {percentage}% on this assessment.
            </p>

            <Button 
              onClick={() => {
                sessionStorage.removeItem("studentName");
                setLocation("/");
              }}
              variant="outline"
              className="mt-4"
            >
              <Home className="w-4 h-4 mr-2" /> Back to Home
            </Button>
          </div>
        </motion.div>

        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <span className="w-1 h-6 bg-primary rounded-full" />
          Detailed Review
        </h3>

        <div className="space-y-6">
          {result.details.map((q, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }} // Staggered animation
              key={q.questionId}
              className={cn(
                "bg-card rounded-xl border p-6 transition-all hover:shadow-md",
                q.correct ? "border-green-500/20 shadow-green-500/5" : "border-red-500/20 shadow-red-500/5"
              )}
            >
              <div className="flex gap-4 mb-4">
                <div className="mt-1 shrink-0">
                  {q.correct ? (
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-500" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold text-muted-foreground mb-1 block">Question {idx + 1}</span>
                  <p className="font-medium text-lg leading-snug">{q.questionText}</p>
                </div>
              </div>

              <div className="pl-10 space-y-2">
                {Object.entries(q.options).map(([key, text]) => {
                  const isUserAnswer = q.userAnswer === key;
                  const isCorrectAnswer = q.correctAnswer === key;
                  
                  let style = "bg-muted/30 border-transparent text-muted-foreground";
                  let icon = null;

                  if (isCorrectAnswer) {
                    style = "bg-green-500/10 border-green-500/50 text-green-700 dark:text-green-300 font-medium";
                    icon = <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />;
                  } else if (isUserAnswer && !q.correct) {
                    style = "bg-red-500/10 border-red-500/50 text-red-700 dark:text-red-300";
                    icon = <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />;
                  } else if (isUserAnswer) {
                      // Correct user answer (already covered by isCorrectAnswer logic mostly, but good for explicit safety)
                       style = "bg-green-500/10 border-green-500/50 text-green-700 dark:text-green-300 font-medium";
                  }

                  return (
                    <div 
                      key={key} 
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg border text-sm",
                        style
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded flex items-center justify-center bg-background/50 text-xs font-bold uppercase shrink-0 border border-black/5 dark:border-white/10">
                          {key}
                        </span>
                        <span>{text}</span>
                      </div>
                      {icon}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
