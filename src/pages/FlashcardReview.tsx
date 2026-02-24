import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { getDecks, getDueCards, reviewCard, type Flashcard } from "@/lib/flashcardStore";

type Rating = "easy" | "medium" | "hard";

const ratingOptions: { key: Rating; label: string; emoji: string }[] = [
  { key: "hard", label: "Сложно", emoji: "😤" },
  { key: "medium", label: "Средне", emoji: "🙂" },
  { key: "easy", label: "Легко", emoji: "😌" },
];

const FlashcardReview = () => {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const deck = getDecks().find((d) => d.id === deckId);

  const [dueCards, setDueCards] = useState<Flashcard[]>(() => (deckId ? getDueCards(deckId) : []));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const [direction, setDirection] = useState(0);

  const current = dueCards[currentIdx];

  const handleRate = useCallback(
    (rating: Rating) => {
      if (!current) return;
      reviewCard(current.id, rating);
      setCompleted((c) => c + 1);
      setFlipped(false);
      setDirection(1);

      setTimeout(() => {
        if (rating === "hard") {
          // Re-fetch due cards (card stays due)
          const refreshed = deckId ? getDueCards(deckId) : [];
          setDueCards(refreshed);
          if (refreshed.length === 0) setSessionDone(true);
          else setCurrentIdx(Math.min(currentIdx, refreshed.length - 1));
        } else if (currentIdx < dueCards.length - 1) {
          setCurrentIdx((i) => i + 1);
        } else {
          // Check if any cards still due (from "hard" re-queues)
          const refreshed = deckId ? getDueCards(deckId) : [];
          if (refreshed.length > 0) {
            setDueCards(refreshed);
            setCurrentIdx(0);
          } else {
            setSessionDone(true);
          }
        }
      }, 300);
    },
    [current, currentIdx, dueCards.length, deckId]
  );

  if (!deck || !deckId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Deck not found.</p>
      </div>
    );
  }

  if (sessionDone || dueCards.length === 0) {
    return (
      <div className="min-h-screen bg-background px-5 pt-14 pb-28 flex flex-col items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card-calm text-center max-w-sm mx-auto">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-xl font-bold text-foreground">All done!</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You reviewed {completed} card{completed !== 1 ? "s" : ""}. Great work!
          </p>
          <motion.button whileTap={{ scale: 0.96 }} onClick={() => navigate(`/flashcards/deck/${deckId}`)} className="btn-mint w-full mt-6">
            Back to Deck
          </motion.button>
        </motion.div>
      </div>
    );
  }

  const progressPct = dueCards.length > 0 ? (currentIdx / dueCards.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-background px-5 pt-14 pb-28">
      <div className="mx-auto max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(`/flashcards/deck/${deckId}`)}>
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </motion.button>
          <h1 className="text-lg font-bold text-foreground truncate max-w-[50%]">{deck.emoji} Review</h1>
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {currentIdx + 1}/{dueCards.length}
            </span>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-4 h-1.5 w-full rounded-full bg-secondary overflow-hidden">
          <motion.div className="h-full rounded-full gradient-mint" animate={{ width: `${progressPct}%` }} transition={{ duration: 0.4 }} />
        </div>

        {/* Card */}
        <div className="mt-8" style={{ perspective: "1000px" }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current.id + (flipped ? "-b" : "-f")}
              custom={direction}
              initial={{ opacity: 0, x: direction >= 0 ? 60 : -60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction >= 0 ? -60 : 60 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              onClick={() => setFlipped(!flipped)}
              className="card-calm cursor-pointer min-h-[280px] flex flex-col items-center justify-center text-center select-none"
            >
              {!flipped ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">Question</p>
                  <p className="text-lg font-bold text-foreground leading-relaxed px-2">{current.front}</p>
                  <p className="mt-6 text-xs text-muted-foreground">Tap to reveal</p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-3">Answer</p>
                  <p className="text-base text-foreground leading-relaxed px-2">{current.back}</p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Rating */}
        <AnimatePresence>
          {flipped && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="mt-6">
              <p className="text-center text-xs text-muted-foreground mb-3">How well did you know this?</p>
              <div className="grid grid-cols-3 gap-2">
                {ratingOptions.map((opt) => (
                  <motion.button
                    key={opt.key}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleRate(opt.key)}
                    className={`card-calm flex flex-col items-center gap-1 py-3 ${
                      opt.key === "hard" ? "border border-destructive/20" : opt.key === "easy" ? "border border-primary/20" : ""
                    }`}
                  >
                    <span className="text-lg">{opt.emoji}</span>
                    <span className="text-[10px] font-semibold text-muted-foreground">{opt.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FlashcardReview;
