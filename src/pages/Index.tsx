import { motion } from "framer-motion";
import { Play, BookOpen, MessageCircle, BarChart3, Flame } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCards } from "@/lib/flashcardStore";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: [0, 0, 0.2, 1] as const },
  }),
};

const Index = () => {
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Доброе утро" : hour < 18 ? "Добрый день" : "Добрый вечер";
  const dueCount = getCards().filter((c) => c.dueDate <= new Date().toISOString()).length;

  return (
    <div className="min-h-screen bg-background px-5 pt-14 pb-28">
      <motion.div initial="hidden" animate="visible" className="mx-auto max-w-lg space-y-6">
        {/* Header */}
        <motion.div custom={0} variants={fadeUp} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{greeting} 👋</h1>
            <p className="mt-1 text-sm text-muted-foreground">Готов учиться сегодня?</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-accent/20 px-3 py-1.5">
            <Flame className="h-4 w-4 text-accent" />
            <span className="text-sm font-bold text-accent-foreground">7</span>
          </div>
        </motion.div>

        {/* AI Suggestion Card */}
        <motion.div custom={1} variants={fadeUp} className="card-calm overflow-hidden">
          <div className="gradient-mint -mx-5 -mt-5 px-5 pt-5 pb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/70">
              Фокус сегодня
            </p>
            <h2 className="mt-1 text-xl font-bold text-primary-foreground">
              Глубокая фокусировка — 25 минут
            </h2>
            <p className="mt-1 text-sm text-primary-foreground/80">
              Начни спокойную сессию для повышения продуктивности.
            </p>
          </div>
          <div className="mt-4">
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate("/focus")}
              className="btn-mint w-full flex items-center justify-center gap-2"
            >
              <Play className="h-4 w-4" />
              Запустить таймер
            </motion.button>
          </div>
        </motion.div>

        {/* Daily Review Card */}
        <motion.div custom={2} variants={fadeUp} className="card-calm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-foreground">Ежедневное повторение</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">{dueCount} карточек на сегодня</p>
            </div>
            <BookOpen className="h-8 w-8 text-primary/40" />
          </div>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate("/flashcards")}
            className="btn-outline-calm mt-4 w-full"
          >
            Повторить сейчас
          </motion.button>
        </motion.div>

        {/* Shortcuts */}
        <motion.div custom={3} variants={fadeUp} className="grid grid-cols-2 gap-3">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate("/ai-tutor")}
            className="card-calm flex flex-col items-center gap-2 py-6"
          >
            <div className="gradient-mint flex h-10 w-10 items-center justify-center rounded-xl">
              <MessageCircle className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold text-foreground">AI-тьютор</span>
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate("/profile")}
            className="card-calm flex flex-col items-center gap-2 py-6"
          >
            <div className="gradient-blue flex h-10 w-10 items-center justify-center rounded-xl">
              <BarChart3 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold text-foreground">Статистика</span>
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Index;
