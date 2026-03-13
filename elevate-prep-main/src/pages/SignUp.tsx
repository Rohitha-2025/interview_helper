import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Brain } from "lucide-react";
import authBg from "@/assets/auth-bg.jpg";
import { authService } from "@/services/api";

const SignUp = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.username.trim()) e.username = "Username is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (form.password.length < 6) e.password = "Min 6 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords don't match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setLoading(true);
      setSuccessMsg("");
      try {
        const result = await authService.signup(form.email, form.password, form.username);

        if (result.error) {
          console.error('Signup error:', result.error);

          // Check for specific error types
          if (result.error.includes("Failed to connect to server")) {
            setErrors({ ...errors, email: "Cannot connect to server. Please check if the backend is running on port 5000." });
          } else if (result.error.includes("rate limit")) {
            setErrors({ ...errors, email: "Too many signup attempts. Please try again after a few minutes." });
          } else if (result.error.includes("already")) {
            setErrors({ ...errors, email: "This email is already registered. Please sign in instead." });
          } else if (result.error.includes("Email not confirmed")) {
            // In development, allow user to continue despite email confirmation requirement
            console.log('Email confirmation required, but proceeding in dev mode...');
            const userId = result.user?.id;
            if (!userId) {
              setErrors({ ...errors, email: 'Signup failed. Please try again.' });
              setLoading(false);
              return;
            }
          } else {
            setErrors({ ...errors, email: result.error || "Signup failed. Please try again." });
          }

          setLoading(false);
          return;
        }

        console.log('Signup response:', result);
        const userId = result.user?.id || result.data?.id;
        if (!userId) {
          setErrors({ ...errors, email: 'Signup failed. Please try again.' });
          setLoading(false);
          return;
        }

        console.log('User created:', { username: form.username, email: form.email, id: userId });

        if (result.requiresEmailConfirmation !== false) {
          setSuccessMsg("Account created! Please check your email (and Spam folder) to verify your account, then sign in.");
          setTimeout(() => navigate("/signin"), 4000);
        } else {
          setSuccessMsg("Account created successfully! Redirecting to sign in...");
          setTimeout(() => navigate("/signin"), 2000);
        }
      } catch (err: any) {
        console.error('Signup exception:', err);
        setErrors({ ...errors, email: err.message || "Error creating account" });
        setLoading(false);
      }
    }
  };

  const updateField = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      <img src={authBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
      <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" />

      {/* Left decorative panel - desktop only */}
      <div className="hidden lg:flex flex-1 relative z-10 items-center justify-center p-12">
        <div className="max-w-md">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center glow-sm">
              <Brain className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl gradient-text">InterviewAce</span>
          </div>
          <h2 className="text-4xl font-display font-bold text-foreground mb-4">Start your journey to interview success</h2>
          <p className="text-muted-foreground leading-relaxed">
            Join thousands of students who have aced their interviews with AI-powered preparation, personalized feedback, and real-world practice.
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
              <h1 className="text-3xl font-display font-bold gradient-text text-center mb-2">Create Account</h1>
              <p className="text-muted-foreground text-center mb-8 text-sm">Start your interview prep journey</p>
            </motion.div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                { field: "username", icon: User, type: "text", label: "Username" },
                { field: "email", icon: Mail, type: "email", label: "Email" },
              ].map(({ field, icon: Icon, type, label }, i) => (
                <motion.div key={field} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1 }}>
                  <div className="relative group">
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <input
                      type={type}
                      placeholder={label}
                      value={form[field as keyof typeof form]}
                      onChange={e => updateField(field, e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-sm"
                    />
                  </div>
                  {errors[field] && <p className="text-destructive text-xs mt-1 ml-1">{errors[field]}</p>}
                </motion.div>
              ))}

              {[
                { field: "password", show: showPassword, toggle: () => setShowPassword(!showPassword), label: "Create Password" },
                { field: "confirmPassword", show: showConfirm, toggle: () => setShowConfirm(!showConfirm), label: "Confirm Password" },
              ].map(({ field, show, toggle, label }, i) => (
                <motion.div key={field} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.1 }}>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <input
                      type={show ? "text" : "password"}
                      placeholder={label}
                      value={form[field as keyof typeof form]}
                      onChange={e => updateField(field, e.target.value)}
                      className="w-full pl-10 pr-10 py-3 bg-muted/50 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-sm"
                    />
                    <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors[field] && <p className="text-destructive text-xs mt-1 ml-1">{errors[field]}</p>}
                </motion.div>
              ))}

              {successMsg && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-success text-sm text-center">{successMsg}</motion.p>}

              <motion.button
                type="submit"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                className="w-full py-3.5 gradient-primary rounded-xl font-semibold text-primary-foreground flex items-center justify-center gap-2 glow-sm hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? "Creating..." : "Create Account"} <ArrowRight className="h-4 w-4" />
              </motion.button>
            </form>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="text-center text-sm text-muted-foreground mt-6">
              Already have an account?{" "}
              <Link to="/signin" className="text-primary hover:underline font-medium">Sign In</Link>
            </motion.p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SignUp;
