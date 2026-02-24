import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, ChevronLeft, ChevronRight, Sparkles, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Flashcard {
  id: number;
  front: string;
  back: string;
  ease: number; // 1.3–3.0
  interval: number; // days
  due: Date;
  repetitions: number;
}

const initialCards: Flashcard[] = [
  { id: 1, front: "What is photosynthesis?", back: "The process by which plants convert sunlight, water, and CO₂ into glucose and oxygen using chlorophyll.", ease: 2.5, interval: 0, due: new Date(), repetitions: 0 },
  { id: 2, front: "What is the powerhouse of the cell?", back: "The mitochondria — it generates most of the cell's ATP through oxidative phosphorylation.", ease: 2.5, interval: 0, due: new Date(), repetitions: 0 },
  { id: 3, front: "Define the Pythagorean theorem", back: "In a right triangle, a² + b² = c², where c is the hypotenuse.", ease: 2.5, interval: 0, due: new Date(), repetitions: 0 },
  { id: 4, front: "What causes tides?", back: "Gravitational pull from the Moon and Sun on Earth's oceans creates regular rise and fall of water levels.", ease: 2.5, interval: 0, due: new Date(), repetitions: 0 },
  { id: 5, front: "What is Newton's First Law?", back: "An object at rest stays at rest, and an object in motion stays in motion, unless acted upon by an external force.", ease: 2.5, interval: 0, due: new Date(), repetitions: 0 },
  { id: 6, front: "What is DNA?", back: "Deoxyribonucleic acid — a double-helix molecule that carries the genetic instructions for life.", ease: 2.5, interval: 0, due: new Date(), repetitions: 0 },
  { id: 7, front: "What is the speed of light?", back: "Approximately 299,792,458 meters per second (≈3×10⁸ m/s) in a vacuum.", ease: 2.5, interval: 0, due: new Date(), repetitions: 0 },
  { id: 8, front: "What is osmosis?", back: "The movement of water molecules through a semipermeable membrane from low to high solute concentration.", ease: 2.5, interval: 0, due: new Date(), repetitions: 0 },
];

type Quality = "again" | "hard" | "good" | "easy";

function applySpacedRepetition(card: Flashcard, quality: Quality): Flashcard {
  const q = quality === "again" ? 0 : quality === "hard" ? 2 : quality === "good" ? 3 : 5;
  let { ease, interval, repetitions } = card;

  if (q < 2) {
    repetitions = 0;
    interval = 0;
  } else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 3;
    else interval = Math.round(interval * ease);

    ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    repetitions += 1;
  }

  const due = new Date();
  due.setDate(due.getDate() + interval);

  return { ...card, ease, interval, repetitions, due };
}

const qualityOptions: { key: Quality; label: string; emoji: string }[] = [
  { key: "again", label: "Ещё раз", emoji: "🔄" },
  { key: "hard", label: "Сложно", emoji: "😤" },
  { key: "good", label: "Хорошо", emoji: "🙂" },
  { key: "easy", label: "Легко", emoji: "😌" },
];

const Flashcards = () => {
  const navigate = useNavigate();
  const [cards, setCards] = useState(initialCards);
  const dueCards = cards.filter((c) => c.due <= new Date());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [direction, setDirection] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  const current = dueCards[currentIdx];

  const handleRate = useCallback(
    (quality: Quality) => {
      if (!current) return;
      const updated = applySpacedRepetition(current, quality);
      setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setCompleted((c) => c + 1);
      setFlipped(false);
      setDirection(1);

      const remaining = dueCards.filter((c, i) => {
        if (i === currentIdx) return quality === "again";
        return i > currentIdx;
      });

      if (remaining.length === 0 && quality !== "again") {
        setTimeout(() => setSessionDone(true), 300);
      } else {
        setTimeout(() => {
          if (quality === "again") {
            // keep same index, card stays due
          } else if (currentIdx < dueCards.length - 1) {
            setCurrentIdx((i) => i + 1);
          } else {
            setSessionDone(true);
          }
        }, 300);
      }
    },
    [current, currentIdx, dueCards]
  );

  if (sessionDone || dueCards.length === 0) {
    return (
      <div className="min-h-screen bg-background px-5 pt-14 pb-28 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card-calm text-center max-w-sm mx-auto"
        >
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-xl font-bold text-foreground">All done!</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You reviewed {completed} card{completed !== 1 ? "s" : ""}. Great work!
          </p>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate("/")}
            className="btn-mint w-full mt-6"
          >
            Back to Home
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
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </motion.button>
          <h1 className="text-lg font-bold text-foreground">Flashcards</h1>
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {currentIdx + 1}/{dueCards.length}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4 h-1.5 w-full rounded-full bg-secondary overflow-hidden">
          <motion.div
            className="h-full rounded-full gradient-mint"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* Card */}
        <div className="mt-8 perspective-1000" style={{ perspective: "1000px" }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current.id + (flipped ? "-back" : "-front")}
              custom={direction}
              initial={{ opacity: 0, x: direction >= 0 ? 60 : -60, rotateY: flipped ? 180 : 0 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              exit={{ opacity: 0, x: direction >= 0 ? -60 : 60 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              onClick={() => setFlipped(!flipped)}
              className="card-calm cursor-pointer min-h-[280px] flex flex-col items-center justify-center text-center select-none"
            >
              {!flipped ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">
                    Question
                  </p>
                  <p className="text-lg font-bold text-foreground leading-relaxed px-2">
                    {current.front}
                  </p>
                  <p className="mt-6 text-xs text-muted-foreground">Tap to reveal</p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-3">
                    Answer
                  </p>
                  <p className="text-base text-foreground leading-relaxed px-2">
                    {current.back}
                  </p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Rating buttons - only show when flipped */}
        <AnimatePresence>
          {flipped && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="mt-6"
            >
              <p className="text-center text-xs text-muted-foreground mb-3">How well did you know this?</p>
              <div className="grid grid-cols-4 gap-2">
                {qualityOptions.map((opt) => (
                  <motion.button
                    key={opt.key}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleRate(opt.key)}
                    className={`card-calm flex flex-col items-center gap-1 py-3 ${
                      opt.key === "again"
                        ? "border border-destructive/20"
                        : opt.key === "easy"
                        ? "border border-primary/20"
                        : ""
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

export default Flashcards;
