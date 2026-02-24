import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Flame, Target, TrendingUp } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { getDecks, getDeckStats } from "@/lib/flashcardStore";

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.35, ease: [0, 0, 0.2, 1] as const },
  }),
};

const DeckStats = () => {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const deck = getDecks().find((d) => d.id === deckId);

  if (!deck || !deckId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Deck not found.</p>
      </div>
    );
  }

  const stats = getDeckStats(deckId);
  const maxCount = Math.max(1, ...stats.last7.map((d) => d.count));

  return (
    <div className="min-h-screen bg-background px-5 pt-14 pb-28">
      <div className="mx-auto max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(`/flashcards/deck/${deckId}`)}>
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </motion.button>
          <h1 className="text-lg font-bold text-foreground">{deck.emoji} Stats</h1>
          <div className="w-5" />
        </div>

        {/* Stat cards */}
        <motion.div initial="hidden" animate="visible" className="mt-6 grid grid-cols-2 gap-3">
          {[
            { icon: BookOpen, label: "Total Cards", value: stats.totalCards, color: "text-primary" },
            { icon: Target, label: "Due Today", value: stats.dueToday, color: "text-accent" },
            { icon: TrendingUp, label: "Avg Retention", value: `${Math.round(stats.avgRetention * 100)}%`, color: "text-primary" },
            { icon: Flame, label: "Review Streak", value: `${stats.streak} day${stats.streak !== 1 ? "s" : ""}`, color: "text-accent" },
          ].map((s, i) => (
            <motion.div key={s.label} custom={i} variants={fadeUp} className="card-calm flex flex-col items-center gap-2 py-5">
              <s.icon className={`h-5 w-5 ${s.color}`} />
              <span className="text-xl font-bold text-foreground">{s.value}</span>
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{s.label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Weekly chart */}
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible" className="card-calm mt-5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Reviews This Week</p>
          <div className="flex items-end justify-between gap-1 h-32">
            {stats.last7.map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end justify-center" style={{ height: "100px" }}>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(d.count / maxCount) * 100}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="w-full max-w-[28px] gradient-mint rounded-lg"
                    style={{ minHeight: d.count > 0 ? "8px" : "0px" }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground font-medium">{d.day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Review button */}
        {stats.dueToday > 0 && (
          <motion.button
            custom={5}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate(`/flashcards/review/${deckId}`)}
            className="btn-mint w-full mt-5"
          >
            Review {stats.dueToday} Due Card{stats.dueToday !== 1 ? "s" : ""}
          </motion.button>
        )}
      </div>
    </div>
  );
};

export default DeckStats;
