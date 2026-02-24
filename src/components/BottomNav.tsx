import { Home, Target, MessageCircle, Calendar, User, Plus } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const tabs = [
  { path: "/", icon: Home, label: "Главная" },
  { path: "/focus", icon: Target, label: "Фокус" },
  { path: "/__fab__", icon: Plus, label: "" },
  { path: "/plan", icon: Calendar, label: "План" },
  { path: "/profile", icon: User, label: "Профиль" },
];

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom">
      <div className="mx-auto max-w-lg">
        <div className="mx-3 mb-3 flex items-end justify-around rounded-3xl bg-card shadow-soft px-2 py-2">
          {tabs.map((tab) => {
            if (tab.path === "/__fab__") {
              return (
                <motion.button
                  key="fab"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => navigate("/ai-tutor")}
                  className="gradient-mint -mt-5 flex h-14 w-14 items-center justify-center rounded-full shadow-glow-mint"
                >
                  <MessageCircle className="h-6 w-6 text-primary-foreground" />
                </motion.button>
              );
            }

            const isActive = location.pathname === tab.path;
            const Icon = tab.icon;

            return (
              <motion.button
                key={tab.path}
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate(tab.path)}
                className="relative flex flex-col items-center gap-0.5 px-4 py-2"
              >
                <Icon
                  className={`h-5 w-5 transition-colors duration-200 ${
                    isActive ? "text-primary" : "text-muted-foreground"
                  }`}
                />
                <span
                  className={`text-[10px] font-medium transition-colors duration-200 ${
                    isActive ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {tab.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -bottom-1 h-1 w-6 rounded-full gradient-mint"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
