import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface QuestionCardProps {
  questionId: number;
  questionNumber: number;
  questionText: string;
  options: Record<string, string>;
  selectedOption?: string;
  onSelectOption: (optionKey: string) => void;
}

export function QuestionCard({
  questionNumber,
  questionText,
  options,
  selectedOption,
  onSelectOption,
}: QuestionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-3xl mx-auto"
    >
      <div className="bg-card rounded-2xl shadow-xl shadow-black/5 border border-border p-6 md:p-8">
        <div className="flex items-start gap-4 mb-6">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0">
            {questionNumber}
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-foreground leading-relaxed">
            {questionText}
          </h2>
        </div>

        <div className="space-y-3">
          {Object.entries(options).map(([key, value]) => (
            <button
              key={key}
              onClick={() => onSelectOption(key)}
              className={cn(
                "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 group relative overflow-hidden",
                selectedOption === key
                  ? "border-primary bg-primary/5 shadow-[0_0_0_2px_rgba(var(--primary),0.2)]"
                  : "border-border bg-background hover:border-primary/50 hover:bg-muted/50"
              )}
            >
              <div className="flex items-center gap-4 relative z-10">
                <span className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border transition-colors",
                  selectedOption === key
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted text-muted-foreground border-border group-hover:border-primary/50"
                )}>
                  {key}
                </span>
                <span className={cn(
                  "text-lg",
                  selectedOption === key ? "text-foreground font-medium" : "text-muted-foreground group-hover:text-foreground"
                )}>
                  {value}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
