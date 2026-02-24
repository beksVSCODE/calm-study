import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw } from "lucide-react";

const DURATIONS = [15, 25, 45];

const Focus = () => {
  const [selected, setSelected] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSeconds = selected * 60;
  const progress = 1 - timeLeft / totalSeconds;
  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0");
  const seconds = (timeLeft % 60).toString().padStart(2, "0");

  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference * (1 - progress);

  const reset = useCallback(() => {
    setRunning(false);
    setCompleted(false);
    setTimeLeft(selected * 60);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [selected]);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            setRunning(false);
            setCompleted(true);
            if (intervalRef.current) clearInterval(intervalRef.current);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, timeLeft]);

  const selectDuration = (d: number) => {
    if (running) return;
    setSelected(d);
    setTimeLeft(d * 60);
    setCompleted(false);
  };

  return (
    <div className="min-h-screen bg-background px-5 pt-14 pb-28">
      <div className="mx-auto max-w-lg">
        <h1 className="text-center text-xl font-bold text-foreground">Режим фокусировки</h1>

        {/* Duration pills */}
        <div className="mt-6 flex justify-center gap-3">
          {DURATIONS.map((d) => (
            <motion.button
              key={d}
              whileTap={{ scale: 0.95 }}
              onClick={() => selectDuration(d)}
              className={`chip ${selected === d ? "chip-active" : "chip-inactive"}`}
            >
              {d} мин
            </motion.button>
          ))}
        </div>

        {/* Timer ring */}
        <div className="mt-10 flex flex-col items-center">
          <div className="relative flex items-center justify-center">
            <svg width="264" height="264" className="-rotate-90">
              <circle
                cx="132"
                cy="132"
                r="120"
                fill="none"
                stroke="hsl(210 20% 94%)"
                strokeWidth="10"
              />
              <motion.circle
                cx="132"
                cy="132"
                r="120"
                fill="none"
                stroke="url(#mintGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
              <defs>
                <linearGradient id="mintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="hsl(174 40% 51%)" />
                  <stop offset="100%" stopColor="hsl(172 46% 63%)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-bold text-foreground tabular-nums">
                {minutes}:{seconds}
              </span>
              <span className="mt-1 text-sm text-muted-foreground">
                {running ? "Фокусируюсь" : completed ? "Завершено!" : "Готов"}
              </span>
            </div>
          </div>

          {/* Motivational message */}
          <AnimatePresence mode="wait">
            {running && (
              <motion.p
                key="motivate"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-6 text-center text-sm text-muted-foreground"
              >
                У тебя отлично получается, продолжай! ✨
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <motion.button whileTap={{ scale: 0.9 }} onClick={reset} className="btn-outline-calm p-3">
            <RotateCcw className="h-5 w-5" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => setRunning(!running)}
            className="btn-mint min-w-[160px]"
          >
            {running ? "Пауза" : completed ? "Перезапустить" : "Начать сессию"}
          </motion.button>
        </div>

        {/* Reflection modal */}
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mt-8 card-calm text-center"
            >
              <p className="text-base font-bold text-foreground">Как прошла сессия?</p>
              <div className="mt-4 flex justify-center gap-3">
                {["😌 Легко", "🙂 Нормально", "😤 Сложно"].map((label) => (
                  <motion.button
                    key={label}
                    whileTap={{ scale: 0.95 }}
                    onClick={reset}
                    className="chip chip-inactive"
                  >
                    {label}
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

export default Focus;
