import { motion } from "framer-motion";
import { Flame, Clock, BookOpen, TrendingUp } from "lucide-react";

const weekData = [
  { day: "Mon", mins: 45 },
  { day: "Tue", mins: 60 },
  { day: "Wed", mins: 30 },
  { day: "Thu", mins: 75 },
  { day: "Fri", mins: 50 },
  { day: "Sat", mins: 20 },
  { day: "Sun", mins: 0 },
];

const subjects = [
  { name: "Биология", pct: 35, color: "gradient-mint" },
  { name: "Математика", pct: 28, color: "gradient-blue" },
  { name: "История", pct: 22, color: "bg-accent" },
  { name: "Химия", pct: 15, color: "bg-muted-foreground" },
];

const maxMins = Math.max(...weekData.map((d) => d.mins), 1);

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0, 0, 0.2, 1] as const },
  }),
};

const Profile = () => {
  return (
    <div className="min-h-screen bg-background px-5 pt-14 pb-28">
      <motion.div initial="hidden" animate="visible" className="mx-auto max-w-lg space-y-6">
        {/* Avatar & Name */}
        <motion.div custom={0} variants={fadeUp} className="flex flex-col items-center">
          <div className="gradient-mint flex h-20 w-20 items-center justify-center rounded-full text-3xl shadow-glow-mint">
            🌱
          </div>
          <h1 className="mt-3 text-xl font-bold text-foreground">Студент</h1>
          <p className="text-sm text-muted-foreground">Растущий ученик</p>
        </motion.div>

        {/* Stats row */}
        <motion.div custom={1} variants={fadeUp} className="grid grid-cols-3 gap-3">
          {[
            { icon: Flame, label: "Серия", value: "7 дней" },
            { icon: Clock, label: "Фокус", value: "4.6 ч" },
            { icon: BookOpen, label: "Карточки", value: "142" },
          ].map((stat) => (
            <div key={stat.label} className="card-calm flex flex-col items-center gap-1 py-4">
              <stat.icon className="h-5 w-5 text-primary" />
              <span className="text-lg font-bold text-foreground">{stat.value}</span>
              <span className="text-[10px] font-medium text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </motion.div>

        {/* Weekly chart */}
        <motion.div custom={2} variants={fadeUp} className="card-calm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground">Недельный прогресс</h3>
          </div>
          <div className="flex items-end justify-between gap-2 h-28">
            {weekData.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.mins / maxMins) * 100}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="w-full rounded-lg gradient-mint min-h-[4px]"
                />
                <span className="text-[10px] font-medium text-muted-foreground">{d.day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Subject breakdown */}
        <motion.div custom={3} variants={fadeUp} className="card-calm">
          <h3 className="text-sm font-bold text-foreground mb-3">Предметы</h3>
          <div className="space-y-3">
            {subjects.map((s) => (
              <div key={s.name} className="flex items-center gap-3">
                <span className="w-20 text-xs font-medium text-muted-foreground">{s.name}</span>
                <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${s.pct}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className={`h-full rounded-full ${s.color}`}
                  />
                </div>
                <span className="text-xs font-bold text-foreground w-8 text-right">{s.pct}%</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Mascot evolution */}
        <motion.div custom={4} variants={fadeUp} className="card-calm text-center">
          <p className="text-sm text-muted-foreground">Your companion is growing!</p>
          <div className="mt-3 flex items-center justify-center gap-4 text-3xl">
            <span className="opacity-30">🌰</span>
            <span className="opacity-50">🌱</span>
            <span className="text-4xl">🪴</span>
            <span className="opacity-30">🌳</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Keep studying to grow!</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Profile;
