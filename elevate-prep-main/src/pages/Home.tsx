import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sparkles, Zap } from "lucide-react";
import TopNav from "@/components/TopNav";
import { useUserData } from "@/hooks/useUserData";

const motivationalMessages = [
  { text: "You're doing great! Focus a little more on Aptitude to unlock your full potential!", color: "text-primary" },
  { text: "You're almost interview ready – just a bit more practice!", color: "text-accent" },
  { text: "Keep pushing! Your consistency is building something amazing.", color: "text-success" },
  { text: "Great progress on Technical skills! Try some mock interviews next.", color: "text-secondary" },
];

const Home = () => {
  const navigate = useNavigate();
  const [message] = useState(() => motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]);
  const { user, userStats, loading } = useUserData();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <p className="text-muted-foreground text-sm">Welcome back,</p>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground mb-2">{user.username || "User"} 👋</h1>
        </motion.div>

        {/* AI Suggestion Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6 mb-12 relative overflow-hidden pulse-glow"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-start gap-4 relative z-10">
            <div className="p-3 rounded-xl bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-primary mb-1 flex items-center gap-1">
                <Zap className="h-3.5 w-3.5" /> AI Insight
              </h3>
              <p className={`${message.color} font-medium leading-relaxed`}>{message.text}</p>
            </div>
          </div>
        </motion.div>

        {/* Status Panel - Full Width */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          <h2 className="text-2xl font-display font-bold text-foreground">{user.username || "User"}'s Status</h2>

          <div className="glass-strong rounded-2xl p-8 space-y-4">
            {[
              { label: "Tests Taken", value: userStats.testsTaken.toString(), icon: "📝" },
              { label: "Current Streak", value: userStats.currentStreak === 0 ? "0 days" : `${userStats.currentStreak} days`, icon: "🔥" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="flex items-center justify-between p-4 glass rounded-xl border border-border/50"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="text-2xl">{stat.icon}</div>
                  <div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                    <div className="text-lg font-bold text-foreground">{stat.value}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Home;
