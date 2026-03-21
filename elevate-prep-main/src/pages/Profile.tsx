import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { User, Calendar, Star, Edit, ChevronRight, Award, BookOpen, LogOut, Camera, Type, Target, X } from "lucide-react";
import TopNav from "@/components/TopNav";
import { useUserData } from "@/hooks/useUserData";
import { profileService, authService } from "@/services/api";

const Profile = () => {
  const navigate = useNavigate();
  const { user, profile, userStats, refetch } = useUserData();
  const [showCalendar, setShowCalendar] = useState(false);
  const [showLearningPath, setShowLearningPath] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [editMode, setEditMode] = useState<'username' | 'photo' | 'company' | null>(null);
  const [editValue, setEditValue] = useState({ username: '', dreamCompany: '', photoPreview: null });
  const points = userStats.creditsAvailable || 0;

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await authService.signout();
    } catch (error) {
      console.error("Sign out error:", error);
    } finally {
      localStorage.removeItem("user");
      // clear the rest just in case
      localStorage.removeItem("profile");
      localStorage.removeItem("userStats"); 
      localStorage.removeItem("userPoints");
      navigate("/signin");
    }
  };

  const handleSaveUsername = async () => {
    if (editValue.username.trim()) {
      try {
        await profileService.updateProfile(user.id, { username: editValue.username.trim() });
        // Update local session storage fallback just for immediate UI feel
        const updatedSession = { ...user, username: editValue.username.trim() };
        localStorage.setItem("user", JSON.stringify(updatedSession));
        await refetch();
      } catch (e) {
        console.error(e);
      } finally {
        setEditValue({ ...editValue, username: '' });
        setEditMode(null);
      }
    }
  };

  const handleSaveCompany = async () => {
    if (editValue.dreamCompany.trim()) {
      try {
        await profileService.updateProfile(user.id, { dreamCompany: editValue.dreamCompany.trim() });
        await refetch();
      } catch (e) {
        console.error(e);
      } finally {
        setEditValue({ ...editValue, dreamCompany: '' });
        setEditMode(null);
      }
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditValue({ ...editValue, photoPreview: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePhoto = async () => {
    if (editValue.photoPreview) {
      try {
        await profileService.updateProfile(user.id, { photo: editValue.photoPreview });
        await refetch();
      } catch (e) {
        console.error(e);
      } finally {
        setEditValue({ username: '', dreamCompany: '', photoPreview: null });
        setEditMode(null);
      }
    }
  };

  const profileEditOptions = [
    {
      icon: Type,
      label: "Edit Username",
      desc: "Change your username",
      onClick: () => {
        setEditValue({ username: user.username, dreamCompany: profile.dreamCompany || '', photoPreview: profile.photo || null });
        setEditMode('username');
        setShowProfileMenu(false);
      }
    },
    {
      icon: Camera,
      label: "Edit Photo",
      desc: "Change your profile picture",
      onClick: () => {
        setEditValue({ username: user.username, dreamCompany: profile.dreamCompany || '', photoPreview: profile.photo || null });
        setEditMode('photo');
        setShowProfileMenu(false);
      }
    },
    {
      icon: Target,
      label: "Edit Dream Company",
      desc: "Update your target company",
      onClick: () => {
        setEditValue({ username: user.username, dreamCompany: profile.dreamCompany || '', photoPreview: profile.photo || null });
        setEditMode('company');
        setShowProfileMenu(false);
      }
    },
  ];

  const menuItems = [
    { icon: Edit, label: "Edit Profile", desc: "Update your information", onClick: () => navigate("/setup?mode=edit") },
    { icon: Calendar, label: "Calendar", desc: "Track your schedule", onClick: () => { setShowCalendar(!showCalendar); setShowLearningPath(false); } },
    { icon: Star, label: "Credit Points", desc: `${points} points available`, onClick: () => { } },
    { icon: BookOpen, label: "Learning Path", desc: "Your progress roadmap", onClick: () => { setShowLearningPath(!showLearningPath); setShowCalendar(false); } },
  ];

  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
  const activeDays = [2, 5, 8, 11, 14, 15, 18, 21, today.getDate()];

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid lg:grid-cols-[320px_1fr] gap-8">
          {/* Left - Profile Card */}
          <div className="space-y-6 relative">
            <motion.button
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={(e) => {
                e.stopPropagation();
                setShowProfileMenu(!showProfileMenu);
              }}
              className="w-full glass-strong rounded-2xl p-8 text-center glow hover:bg-muted/20 transition-all group relative"
            >
              <div className="w-24 h-24 rounded-full gradient-primary mx-auto flex items-center justify-center mb-4 group-hover:scale-110 transition-transform overflow-hidden">
                {profile.photo ? (
                  <img
                    src={profile.photo}
                    alt={user.username}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <User className="h-12 w-12 text-primary-foreground" />
                )}
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground">{user.username}</h2>
              <p className="text-sm text-muted-foreground mb-3">{user.email}</p>
              {profile.dreamCompany && (
                <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  🎯 Targeting {profile.dreamCompany}
                </div>
              )}

              {/* Edit Icon */}
              <div className="absolute top-4 right-4 p-2 rounded-lg bg-primary/20 group-hover:bg-primary/30 transition-colors opacity-0 group-hover:opacity-100">
                <Edit className="h-4 w-4 text-primary" />
              </div>
            </motion.button>

            {/* Profile Edit Menu - Appears in center */}
            <AnimatePresence>
              {showProfileMenu && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                  {/* Backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowProfileMenu(false)}
                    className="absolute inset-0 bg-black/50"
                  />

                  {/* Menu Modal */}
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-sm glass-strong rounded-2xl p-4 space-y-2 shadow-2xl"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-display font-semibold text-foreground text-sm">Edit Profile</h3>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowProfileMenu(false)}
                        className="p-1.5 hover:bg-muted/30 rounded-lg transition-colors"
                      >
                        <X className="h-4 w-4 text-muted-foreground" />
                      </motion.button>
                    </div>

                    {profileEditOptions.map((option, i) => (
                      <motion.button
                        key={option.label}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          option.onClick();
                        }}
                        className="w-full flex items-center gap-3 p-3.5 glass rounded-lg hover:bg-muted/30 transition-all group text-left"
                      >
                        <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                          <option.icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-foreground">{option.label}</div>
                          <div className="text-xs text-muted-foreground">{option.desc}</div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </motion.button>
                    ))}
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Edit Modal - Appears in center */}
            <AnimatePresence>
              {editMode === 'username' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                  {/* Backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setEditMode(null)}
                    className="absolute inset-0 bg-black/50"
                  />

                  {/* Edit Modal */}
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-sm glass-strong rounded-2xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display font-semibold text-foreground text-lg">Edit Username</h3>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setEditValue({ username: '', dreamCompany: '', photoPreview: null });
                          setEditMode(null);
                        }}
                        className="p-1.5 hover:bg-muted/30 rounded-lg transition-colors"
                      >
                        <X className="h-4 w-4 text-muted-foreground" />
                      </motion.button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">Username</label>
                        <input
                          type="text"
                          value={editValue.username}
                          onChange={(e) => setEditValue({ ...editValue, username: e.target.value })}
                          className="w-full px-4 py-2.5 glass rounded-lg text-foreground placeholder-muted-foreground border border-primary/20 focus:border-primary/50 focus:outline-none transition-colors"
                          placeholder="Enter your username"
                        />
                      </div>

                      <div className="flex gap-3">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setEditValue({ username: '', dreamCompany: '', photoPreview: null });
                            setEditMode(null);
                          }}
                          className="flex-1 px-4 py-2 rounded-lg border border-primary/20 text-foreground hover:bg-muted/30 transition-colors"
                        >
                          Cancel
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleSaveUsername}
                          className="flex-1 px-4 py-2 rounded-lg gradient-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
                        >
                          Save Username
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Edit Dream Company Modal */}
            <AnimatePresence>
              {editMode === 'company' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                  {/* Backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => {
                      setEditValue({ username: '', dreamCompany: '', photoPreview: null });
                      setEditMode(null);
                    }}
                    className="absolute inset-0 bg-black/50"
                  />

                  {/* Edit Modal */}
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-sm glass-strong rounded-2xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display font-semibold text-foreground text-lg">Edit Dream Company</h3>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setEditValue({ username: '', dreamCompany: '', photoPreview: null });
                          setEditMode(null);
                        }}
                        className="p-1.5 hover:bg-muted/30 rounded-lg transition-colors"
                      >
                        <X className="h-4 w-4 text-muted-foreground" />
                      </motion.button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">Dream Company</label>
                        <input
                          type="text"
                          value={editValue.dreamCompany}
                          onChange={(e) => setEditValue({ ...editValue, dreamCompany: e.target.value })}
                          className="w-full px-4 py-2.5 glass rounded-lg text-foreground placeholder-muted-foreground border border-primary/20 focus:border-primary/50 focus:outline-none transition-colors"
                          placeholder="Enter your target company"
                        />
                      </div>

                      <div className="flex gap-3">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setEditValue({ username: '', dreamCompany: '', photoPreview: null });
                            setEditMode(null);
                          }}
                          className="flex-1 px-4 py-2 rounded-lg border border-primary/20 text-foreground hover:bg-muted/30 transition-colors"
                        >
                          Cancel
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleSaveCompany}
                          className="flex-1 px-4 py-2 rounded-lg gradient-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
                        >
                          Save Company
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Edit Photo Modal */}
            <AnimatePresence>
              {editMode === 'photo' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                  {/* Backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => {
                      setEditValue({ username: '', dreamCompany: '', photoPreview: null });
                      setEditMode(null);
                    }}
                    className="absolute inset-0 bg-black/50"
                  />

                  {/* Edit Modal */}
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-sm glass-strong rounded-2xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display font-semibold text-foreground text-lg">Edit Profile Photo</h3>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setEditValue({ username: '', dreamCompany: '', photoPreview: null });
                          setEditMode(null);
                        }}
                        className="p-1.5 hover:bg-muted/30 rounded-lg transition-colors"
                      >
                        <X className="h-4 w-4 text-muted-foreground" />
                      </motion.button>
                    </div>

                    <div className="space-y-4">
                      {/* Photo Preview */}
                      <div className="flex justify-center">
                        <div className="w-32 h-32 rounded-full gradient-primary flex items-center justify-center overflow-hidden">
                          {editValue.photoPreview ? (
                            <img
                              src={editValue.photoPreview}
                              alt="Profile preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Camera className="h-12 w-12 text-primary-foreground" />
                          )}
                        </div>
                      </div>

                      {/* File Upload */}
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">Choose Photo</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoChange}
                          className="w-full px-4 py-2.5 glass rounded-lg text-foreground placeholder-muted-foreground border border-primary/20 focus:border-primary/50 focus:outline-none transition-colors file:bg-primary file:text-primary-foreground file:border-0 file:rounded-lg file:px-3 file:py-1 file:cursor-pointer hover:file:opacity-90"
                        />
                        <p className="text-xs text-muted-foreground mt-2">
                          {editValue.photoPreview ? "Photo selected" : "Select a photo from your device"}
                        </p>
                      </div>

                      <div className="flex gap-3">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setEditValue({ username: '', dreamCompany: '', photoPreview: null });
                            setEditMode(null);
                          }}
                          className="flex-1 px-4 py-2 rounded-lg border border-primary/20 text-foreground hover:bg-muted/30 transition-colors"
                        >
                          Cancel
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleSavePhoto}
                          disabled={!editValue.photoPreview}
                          className="flex-1 px-4 py-2 rounded-lg gradient-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Save Photo
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Navigation Menu */}
            <div className="space-y-4">
              {menuItems.map((item, i) => (
                <motion.button
                  key={item.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  onClick={item.onClick}
                  className="w-full flex items-center gap-4 p-5 glass rounded-xl hover:bg-muted/30 transition-all group"
                >
                  <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-foreground">{item.label}</div>
                    <div className="text-xs text-muted-foreground">{item.desc}</div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                </motion.button>
              ))}

              {/* Sign Out Button */}
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 }}
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="w-full flex items-center gap-4 p-5 glass rounded-xl hover:bg-destructive/10 transition-all group disabled:opacity-50 mt-6"
              >
                <div className="p-3 rounded-lg bg-destructive/10 group-hover:bg-destructive/20 transition-colors">
                  <LogOut className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium text-destructive">{isSigningOut ? 'Signing Out...' : 'Sign Out'}</div>
                  <div className="text-xs text-muted-foreground">Logout from your account</div>
                </div>
                <ChevronRight className="h-5 w-5 text-destructive/60 group-hover:text-destructive transition-colors" />
              </motion.button>
            </div>
          </div>

          {/* Right - Content Area */}
          <div className="space-y-4">
            {/* Default State (Empty or Placeholder) */}
            {!showCalendar && !showLearningPath && (
              <div className="h-full flex items-center justify-center glass rounded-2xl p-12 text-center text-muted-foreground border-dashed border-2 border-border/50 hidden lg:flex min-h-[400px]">
                <div className="space-y-3">
                  <div className="text-4xl">✨</div>
                  <p>Select an option from the menu to view details.</p>
                </div>
              </div>
            )}

            {/* Calendar */}
            {showCalendar && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="glass rounded-2xl p-6">
                <h3 className="font-display font-semibold text-foreground mb-4 text-center text-lg">
                  {today.toLocaleString("default", { month: "long", year: "numeric" })}
                </h3>
                <div className="grid grid-cols-7 gap-1.5 text-center max-w-sm mx-auto">
                  {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                    <div key={`${d}-${i}`} className="text-xs text-muted-foreground font-medium py-1">{d}</div>
                  ))}
                  {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const isToday = day === today.getDate();
                    const isActive = activeDays.includes(day);
                    return (
                      <div key={day}
                        className={`py-2 rounded-lg text-sm font-medium transition-all ${isToday ? "gradient-primary text-primary-foreground glow-sm" :
                          isActive ? "bg-primary/20 text-primary" : "text-muted-foreground hover:bg-muted"
                          }`}
                      >{day}</div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Learning Path */}
            {showLearningPath && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="glass rounded-2xl p-6 space-y-6 relative overflow-hidden">
                <h3 className="font-display font-semibold text-foreground mb-6 text-xl">
                  Preparation Roadmap
                </h3>

                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border border-primary bg-primary/20 text-primary shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 glow-sm z-10 transition-transform">
                      1
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors shadow-sm relative before:absolute before:w-4 before:h-4 before:bg-primary/5 before:border-l before:border-b before:border-primary/30 before:top-1/2 before:-translate-y-1/2 before:-left-2 before:rotate-45 md:group-odd:before:-right-2 md:group-odd:before:left-auto md:group-odd:before:border-r md:group-odd:before:border-t md:group-odd:before:border-l-0 md:group-odd:before:border-b-0 cursor-pointer" onClick={() => navigate('/aptitude')}>
                      <h4 className="font-bold text-foreground text-sm">Aptitude & Logic</h4>
                      <p className="text-xs text-muted-foreground mt-1">Master foundational problem-solving and quantitive reasoning skills.</p>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-background text-muted-foreground shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-transform">
                      2
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-muted/10 hover:bg-muted/20 transition-colors shadow-sm relative before:absolute before:w-4 before:h-4 before:bg-muted/10 before:border-l before:border-b before:border-border before:top-1/2 before:-translate-y-1/2 before:-left-2 before:rotate-45 md:group-odd:before:-right-2 md:group-odd:before:left-auto md:group-odd:before:border-r md:group-odd:before:border-t md:group-odd:before:border-l-0 md:group-odd:before:border-b-0 cursor-pointer" onClick={() => navigate('/technical')}>
                      <h4 className="font-bold text-foreground text-sm">Technical Challenge</h4>
                      <p className="text-xs text-muted-foreground mt-1">Solve coding problems tailored for top tech companies.</p>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-background text-muted-foreground shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-transform">
                      3
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-muted/10 hover:bg-muted/20 transition-colors shadow-sm relative before:absolute before:w-4 before:h-4 before:bg-muted/10 before:border-l before:border-b before:border-border before:top-1/2 before:-translate-y-1/2 before:-left-2 before:rotate-45 md:group-odd:before:-right-2 md:group-odd:before:left-auto md:group-odd:before:border-r md:group-odd:before:border-t md:group-odd:before:border-l-0 md:group-odd:before:border-b-0 cursor-pointer" onClick={() => navigate('/gd-interview')}>
                      <h4 className="font-bold text-foreground text-sm">Group Discussion</h4>
                      <p className="text-xs text-muted-foreground mt-1">Practice communication and collaboration scenarios.</p>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-background text-muted-foreground shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-transform">
                      4
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-muted/10 hover:bg-muted/20 transition-colors shadow-sm relative before:absolute before:w-4 before:h-4 before:bg-muted/10 before:border-l before:border-b before:border-border before:top-1/2 before:-translate-y-1/2 before:-left-2 before:rotate-45 md:group-odd:before:-right-2 md:group-odd:before:left-auto md:group-odd:before:border-r md:group-odd:before:border-t md:group-odd:before:border-l-0 md:group-odd:before:border-b-0 cursor-pointer" onClick={() => navigate('/gd-interview')}>
                      <h4 className="font-bold text-foreground text-sm">HR & Assessment</h4>
                      <p className="text-xs text-muted-foreground mt-1">Ace your behavioural round with the AI Recruiter.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
