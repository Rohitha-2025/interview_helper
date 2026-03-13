import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, Brain, Code, MessageCircle, Target, TrendingUp, Zap, CheckCircle, Star } from "lucide-react";
import authBg from "@/assets/auth-bg.jpg";

const features = [
  {
    icon: Brain,
    title: "Aptitude Training",
    desc: "Sharpen logical reasoning, quantitative analysis, and verbal ability with AI-curated questions.",
  },
  {
    icon: Code,
    title: "Technical Mastery",
    desc: "Practice coding, data structures, algorithms, and system design with real interview questions.",
  },
  {
    icon: MessageCircle,
    title: "AI Mock Interviews",
    desc: "Simulate Group Discussions and 1-on-1 interviews with our intelligent AI coach.",
  },
  {
    icon: Target,
    title: "Personalized Path",
    desc: "Get a custom preparation roadmap based on your dream company and skill level.",
  },
];

const stats = [
  { value: "10K+", label: "Practice Questions" },
  { value: "95%", label: "Success Rate" },
  { value: "500+", label: "Companies Covered" },
  { value: "24/7", label: "AI Availability" },
];

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-strong border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center glow-sm">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg gradient-text">InterviewAce</span>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/signin")}
              className="px-5 py-2 rounded-xl text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
            >
              Sign In
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/signup")}
              className="px-5 py-2 gradient-primary rounded-xl text-sm font-semibold text-primary-foreground glow-sm"
            >
              Get Started
            </motion.button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-16">
        <img src={authBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-15" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />

        {/* Floating orbs */}
        <div className="absolute top-32 left-[10%] w-72 h-72 bg-primary/8 rounded-full blur-3xl float-animation" />
        <div className="absolute bottom-32 right-[10%] w-96 h-96 bg-secondary/8 rounded-full blur-3xl float-animation" style={{ animationDelay: "3s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left - Text */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6"
              >
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-foreground">AI-Powered Interview Preparation</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-display font-bold leading-tight mb-6"
              >
                <span className="text-foreground">Ace Your</span>
                <br />
                <span className="gradient-text">Next Interview</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-8 max-w-xl"
              >
                Practice aptitude, master technical concepts, and simulate real interviews with our AI-powered platform. Get personalized feedback and land your dream job.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate("/signup")}
                  className="px-8 py-4 gradient-primary rounded-xl font-semibold text-primary-foreground flex items-center justify-center gap-2 glow text-base"
                >
                  Start Free Prep <ArrowRight className="h-5 w-5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate("/signin")}
                  className="px-8 py-4 glass rounded-xl font-medium text-foreground hover:bg-muted/50 transition-colors text-base"
                >
                  I already have an account
                </motion.button>
              </motion.div>
            </div>

            {/* Right - Stats / Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="hidden lg:block"
            >
              <div className="glass-strong rounded-3xl p-8 glow relative">
                <div className="absolute -top-3 -right-3 px-3 py-1 rounded-full gradient-primary text-xs font-bold text-primary-foreground">
                  LIVE
                </div>
                <div className="space-y-4">
                  {[
                    { label: "Aptitude Score", value: 85, color: "from-primary to-primary" },
                    { label: "Technical Skills", value: 72, color: "from-secondary to-secondary" },
                    { label: "Interview Ready", value: 68, color: "from-accent to-accent" },
                  ].map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + i * 0.15 }}
                    >
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-foreground font-medium">{item.label}</span>
                        <span className="text-primary font-bold">{item.value}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full bg-gradient-to-r ${item.color} rounded-full`}
                          initial={{ width: 0 }}
                          animate={{ width: `${item.value}%` }}
                          transition={{ delay: 1 + i * 0.15, duration: 1, ease: "easeOut" }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {[
                    { icon: "📝", label: "Tests", value: "248" },
                    { icon: "🔥", label: "Streak", value: "12d" },
                    { icon: "⭐", label: "Rank", value: "Top 5%" },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.2 + i * 0.1 }}
                      className="glass rounded-xl p-3 text-center"
                    >
                      <div className="text-lg mb-0.5">{stat.icon}</div>
                      <div className="text-sm font-bold text-foreground">{stat.value}</div>
                      <div className="text-[10px] text-muted-foreground">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative z-10 -mt-8 sm:-mt-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-strong rounded-2xl p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 glow"
          >
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-2xl sm:text-3xl font-display font-bold gradient-text">{stat.value}</div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-4">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Why InterviewAce?</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4">
              Everything You Need to <span className="gradient-text">Succeed</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              A complete toolkit designed to make your interview preparation efficient, engaging, and result-oriented.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="glass rounded-2xl p-6 group hover:glow transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feat.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold text-foreground text-lg mb-2">{feat.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 sm:py-28 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
              Three simple steps to interview success.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Set Your Goals", desc: "Tell us your dream company, skills, and experience level for a personalized path.", icon: Target },
              { step: "02", title: "Practice Daily", desc: "Complete aptitude tests, solve technical challenges, and do mock interviews.", icon: TrendingUp },
              { step: "03", title: "Get Interview Ready", desc: "Track progress, strengthen weak areas, and ace your interviews with confidence.", icon: CheckCircle },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className="relative inline-flex mb-6">
                  <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center">
                    <item.icon className="h-7 w-7 text-primary" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-lg gradient-primary text-xs font-bold text-primary-foreground flex items-center justify-center">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-foreground text-xl mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials / CTA */}
      <section className="py-20 sm:py-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-strong rounded-3xl p-8 sm:p-12 text-center glow"
          >
            <div className="flex justify-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} className="h-5 w-5 text-accent fill-accent" />
              ))}
            </div>
            <p className="text-foreground text-lg sm:text-xl font-medium mb-4 max-w-2xl mx-auto leading-relaxed">
              "InterviewAce transformed my preparation. The AI mock interviews and personalized feedback helped me land my dream job at Google!"
            </p>
            <p className="text-primary font-semibold">— Priya S., Software Engineer</p>

            <div className="mt-10 pt-8 border-t border-border/30">
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-foreground mb-4">
                Ready to <span className="gradient-text">Get Started?</span>
              </h3>
              <p className="text-muted-foreground text-sm sm:text-base mb-6 max-w-md mx-auto">
                Join thousands of students who aced their interviews with InterviewAce.
              </p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate("/signup")}
                className="px-8 py-4 gradient-primary rounded-xl font-semibold text-primary-foreground inline-flex items-center gap-2 glow text-base"
              >
                Create Free Account <ArrowRight className="h-5 w-5" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md gradient-primary flex items-center justify-center">
              <Brain className="h-3 w-3 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold text-sm text-foreground">InterviewAce</span>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 InterviewAce. Built for future leaders.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
