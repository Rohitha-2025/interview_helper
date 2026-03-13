import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Building2, Code, Briefcase, GraduationCap, Target, ArrowRight, Sparkles, ChevronLeft } from "lucide-react";

const experienceOptions = ["0 years (Fresher)", "1–3 years", "3–5 years", "5–10 years", "10+ years"];
const domainOptions = ["Software Development", "Data Science", "AI/ML", "Cloud & DevOps", "Cybersecurity", "Product Management", "UI/UX Design"];

const Setup = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditMode = searchParams.get("mode") === "edit";
  
  useEffect(() => {
    // Only redirect if not in edit mode AND not a new user
    if (!isEditMode) {
      const isNewUser = localStorage.getItem("isNewUser");
      if (!isNewUser) {
        navigate("/home");
      }
    }
  }, [navigate, isEditMode]);
  
  const savedProfile = JSON.parse(localStorage.getItem("profile") || "{}");
  const [form, setForm] = useState({
    dreamCompany: savedProfile.dreamCompany || "",
    skills: savedProfile.skills || "",
    experience: savedProfile.experience || "",
    degree: savedProfile.degree || "",
    domain: savedProfile.domain || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("setupDone", "true");
    localStorage.setItem("profile", JSON.stringify(form));
    if (!isEditMode) {
      localStorage.setItem("userPoints", "0");
      localStorage.removeItem("isNewUser");
      navigate("/home");
    } else {
      navigate("/profile");
    }
  };

  const fields = [
    { key: "dreamCompany", icon: Building2, label: "Dream Company", placeholder: "e.g. Google, Microsoft" },
    { key: "skills", icon: Code, label: "Skills", placeholder: "e.g. React, Python, SQL" },
    { key: "degree", icon: GraduationCap, label: "Degree", placeholder: "e.g. B.Tech Computer Science" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl"
      >
        <div className="glass-strong rounded-2xl p-8 sm:p-10 glow">
          {isEditMode && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => navigate("/profile")}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" /> Back to Profile
            </motion.button>
          )}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
              <Sparkles className="h-3 w-3" /> {isEditMode ? "Update" : "Personalize"} Your Experience
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground">{isEditMode ? "Edit" : "Set Up"} Your Profile</h1>
            <p className="text-muted-foreground text-sm mt-2">{isEditMode ? "Update your information" : "Help us tailor your interview preparation"}</p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {fields.map(({ key, icon: Icon, label, placeholder }, i) => (
              <motion.div key={key} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }}>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{label}</label>
                <div className="relative group">
                  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <input
                    type="text"
                    placeholder={placeholder}
                    value={form[key as keyof typeof form]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-sm"
                  />
                </div>
              </motion.div>
            ))}

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.54 }}>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Experience</label>
              <div className="relative group">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors z-10" />
                <select
                  value={form.experience}
                  onChange={e => setForm(f => ({ ...f, experience: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-sm appearance-none"
                >
                  <option value="" className="bg-card">Select experience</option>
                  {experienceOptions.map(o => <option key={o} value={o} className="bg-card">{o}</option>)}
                </select>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.62 }}>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Domain of Interest</label>
              <div className="relative group">
                <Target className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors z-10" />
                <select
                  value={form.domain}
                  onChange={e => setForm(f => ({ ...f, domain: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-xl text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-sm appearance-none"
                >
                  <option value="" className="bg-card">Select domain</option>
                  {domainOptions.map(o => <option key={o} value={o} className="bg-card">{o}</option>)}
                </select>
              </div>
            </motion.div>

            <motion.button
              type="submit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 gradient-primary rounded-xl font-semibold text-primary-foreground flex items-center justify-center gap-2 glow-sm hover:opacity-90 transition-opacity mt-6"
            >
              Complete Setup <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default Setup;
