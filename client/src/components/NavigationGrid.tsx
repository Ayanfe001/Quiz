import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Grid3X3, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavigationGridProps {
  totalQuestions: number;
  currentQuestionIndex: number;
  answers: Record<number, string>;
  onNavigate: (index: number) => void;
  questions: { id: number }[];
}

export function NavigationGrid({ 
  totalQuestions, 
  currentQuestionIndex, 
  answers, 
  onNavigate,
  questions
}: NavigationGridProps) {
  const answeredCount = Object.keys(answers).length;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Grid3X3 className="w-4 h-4" />
          <span className="hidden sm:inline">Question Map</span>
          <span className="inline-flex items-center justify-center px-2 py-0.5 ml-1 text-xs font-bold bg-primary/10 text-primary rounded-full">
            {answeredCount}/{totalQuestions}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[300px] sm:w-[400px] overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle>Quiz Navigation</SheetTitle>
        </SheetHeader>
        
        <div className="grid grid-cols-5 gap-2">
          {questions.map((q, index) => {
            const isAnswered = !!answers[q.id];
            const isCurrent = currentQuestionIndex === index;
            
            return (
              <button
                key={q.id}
                onClick={() => onNavigate(index)}
                className={cn(
                  "aspect-square rounded-lg text-sm font-medium flex flex-col items-center justify-center transition-all relative overflow-hidden",
                  isCurrent 
                    ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2" 
                    : isAnswered 
                      ? "bg-primary/20 text-primary hover:bg-primary/30" 
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {index + 1}
                {isAnswered && (
                  <div className="absolute bottom-1 right-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-current" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-8 space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold">1</div>
            <span>Current Question</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-primary/20" />
            <span>Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-muted" />
            <span>Not Visited</span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
