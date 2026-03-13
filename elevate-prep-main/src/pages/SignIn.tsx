import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, ArrowRight, User, Brain, Mail } from "lucide-react";
import authBg from "@/assets/auth-bg.jpg";
import { authService } from "@/services/api";

const SignIn = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      const result = await authService.signin(form.email, form.password);

      if (result.error) {
        console.error('SignIn error:', result.error);

        // Check for specific error types
        if (result.error.includes("Failed to connect to server")) {
          setError("Cannot connect to server. Please check if the backend is running on port 5000.");
        } else if (result.error.includes("rate limit")) {
          setError("Too many login attempts. Please try again after a few minutes.");
        } else if (result.error.includes("Email not confirmed")) {
          setError("Email not confirmed yet. You can still use the app - check your email for the confirmation link.");
          setLoading(false);
          return;
        } else if (result.error.includes("Invalid username")) {
          setError(result.error);
        } else if (result.error.includes("Invalid")) {
          setError("Invalid email or password");
        } else {
          setError(result.error || "Sign in failed. Please try again.");
        }
        setLoading(false);
        return;
      }

      console.log('SignIn response:', result);
      const userId = result.user?.id || result.data?.id;
      if (!userId) {
        setError('Sign in failed. Please try again.');
        setLoading(false);
        return;
      }

      localStorage.setItem("isLoggedIn", "true");
      // Use the username from the backend response, falling back safely
      const finalUsername = result.user?.username || result.user?.user_metadata?.username || (result.user?.email ? result.user.email.split('@')[0] : 'User');
      localStorage.setItem("user", JSON.stringify({ id: userId, email: result.user?.email || form.email, username: finalUsername }));
      // Ensure points exist for returning users
      if (!localStorage.getItem("userPoints")) {
        localStorage.setItem("userPoints", "0");
      }
      console.log('User stored in localStorage:', { id: userId });
      navigate("/home");
    } catch (err: any) {
      console.error('SignIn exception:', err);
      setError(err.message || "Login failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      <img src={authBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
      <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" />

      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-1 relative z-10 items-center justify-center p-12">
        <div className="max-w-md">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center glow-sm">
              <Brain className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl gradient-text">InterviewAce</span>
          </div>
          <h2 className="text-4xl font-display font-bold text-foreground mb-4">Welcome back to your journey</h2>
          <p className="text-muted-foreground leading-relaxed">
            Continue your interview preparation where you left off. Your progress, insights, and practice sessions are waiting for you.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center relative z-10 p-4 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <div className="glass-strong rounded-2xl p-8 sm:p-10 glow">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <h1 className="text-3xl font-display font-bold gradient-text text-center mb-2">Welcome Back</h1>
              <p className="text-muted-foreground text-center mb-8 text-sm">Sign in to continue your journey</p>
            </motion.div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                <div className="relative group">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <input
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setError(""); }}
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-sm"
                  />
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={form.password}
                    onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setError(""); }}
                    className="w-full pl-10 pr-10 py-3 bg-muted/50 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-sm"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </motion.div>

              {error && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-destructive text-xs text-center">
                  {error}
                </motion.p>
              )}

              <motion.button
                type="submit"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                className="w-full py-3.5 gradient-primary rounded-xl font-semibold text-primary-foreground flex items-center justify-center gap-2 glow-sm hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign In"} <ArrowRight className="h-4 w-4" />
              </motion.button>
            </form>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="text-center text-sm text-muted-foreground mt-6">
              Don't have an account?{" "}
              <Link to="/signup" className="text-primary hover:underline font-medium">Create Account</Link>
            </motion.p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SignIn;
