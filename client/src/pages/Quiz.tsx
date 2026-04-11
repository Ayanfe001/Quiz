import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuestions, useSubmitQuiz, type QuizResult } from "@/hooks/use-quiz";
import { Header } from "@/components/Header";
import { QuestionCard } from "@/components/QuestionCard";
import { Timer } from "@/components/Timer";
import { NavigationGrid } from "@/components/NavigationGrid";
import { Button } from "@/components/ui/button";
import { ResultsView } from "@/pages/Results";
import { Loader2, ChevronLeft, ChevronRight, Send, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Quiz() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: questions, isLoading, error } = useQuestions();
  const { mutate: submit, isPending: isSubmitting } = useSubmitQuiz();
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  
  // Get student name securely
  const studentName = sessionStorage.getItem("studentName");

  useEffect(() => {
    if (!studentName) {
      setLocation("/");
    }
  }, [studentName, setLocation]);

  const handleSelectOption = (questionId: number, option: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const handleTimeExpire = () => {
    toast({
      title: "Time's up!",
      description: "Submitting your quiz automatically.",
      variant: "destructive",
    });
    handleSubmit();
  };

  const handleSubmit = () => {
    if (!studentName) return;
    
    // Transform answers map: key should be string for the API record
    const formattedAnswers: Record<string, string> = {};
    Object.entries(answers).forEach(([k, v]) => {
      formattedAnswers[k] = v;
    });

    submit(
      { studentName, answers: formattedAnswers },
      {
        onSuccess: (data) => {
          setResult(data);
          setIsFinished(true);
          window.scrollTo(0, 0);
        },
        onError: (err) => {
          toast({
            title: "Submission Failed",
            description: err.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  if (!studentName) return null;

  if (isLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Loading examination data...</p>
      </div>
    );
  }

  if (error || !questions) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Failed to load quiz</h2>
        <p className="text-muted-foreground mb-6">There was a problem connecting to the server.</p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  if (isFinished && result) {
    return <ResultsView result={result} />;
  }

  const currentQuestion = questions[currentIdx];
  const totalQuestions = questions.length;
  const isLastQuestion = currentIdx === totalQuestions - 1;

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      
      {/* Quiz Controls Bar */}
      <div className="bg-card border-b sticky top-16 z-40 px-4 py-3 shadow-sm">
        <div className="container mx-auto flex items-center justify-between">
          <Timer 
            durationSeconds={20 * 60} 
            onExpire={handleTimeExpire} 
            isActive={!isFinished} 
          />
          <NavigationGrid 
            totalQuestions={totalQuestions}
            currentQuestionIndex={currentIdx}
            answers={answers}
            questions={questions}
            onNavigate={setCurrentIdx}
          />
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-4 flex justify-between items-center text-sm text-muted-foreground md:hidden">
          <span>Question {currentIdx + 1} of {totalQuestions}</span>
        </div>

        <QuestionCard 
          questionId={currentQuestion.id}
          questionNumber={currentIdx + 1}
          questionText={currentQuestion.questionText}
          options={currentQuestion.options}
          selectedOption={answers[currentQuestion.id]}
          onSelectOption={(opt) => handleSelectOption(currentQuestion.id, opt)}
        />

        {/* Navigation Footer */}
        <div className="fixed bottom-0 left-0 w-full bg-background/80 backdrop-blur-lg border-t p-4 z-50">
          <div className="container mx-auto max-w-3xl flex justify-between items-center gap-4">
            <Button
              variant="outline"
              onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              className="w-28"
            >
              <ChevronLeft className="w-4 h-4 mr-2" /> Previous
            </Button>

            {isLastQuestion ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    className="w-32 bg-primary font-bold shadow-lg shadow-primary/20"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>Submit <Send className="w-4 h-4 ml-2" /></>
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Submit Assessment?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You have answered {Object.keys(answers).length} out of {totalQuestions} questions. 
                      You cannot change your answers after submission.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Review</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSubmit} className="bg-primary text-white">
                      Confirm Submit
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <Button
                onClick={() => setCurrentIdx(prev => Math.min(totalQuestions - 1, prev + 1))}
                className="w-28"
              >
                Next <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
