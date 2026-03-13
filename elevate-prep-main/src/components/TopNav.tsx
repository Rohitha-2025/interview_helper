import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, Code, MessageCircle, User, Home, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useUserData } from "@/hooks/useUserData";

const navLinks = [
  { to: "/home", icon: Home, label: "Home" },
  { to: "/aptitude", icon: Brain, label: "Aptitude" },
  { to: "/technical", icon: Code, label: "Technical" },
  { to: "/gd-interview", icon: MessageCircle, label: "GD/Interview" },
  { to: "/profile", icon: User, label: "Profile" },
];

const TopNav = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile } = useUserData();

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass-strong border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Profile */}
            <div className="flex items-center gap-4">
              <NavLink to="/home" className="flex items-center gap-3 group">
                {/* Profile Photo as Logo */}
                <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center overflow-hidden shadow-sm">
                  {profile.photo ? (
                    <img
                      src={profile.photo}
                      alt={user.username || "Profile"}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User className="h-5 w-5 text-primary-foreground" />
                  )}
                </div>
                <span className="font-display font-bold text-lg gradient-text hidden sm:block">
                  InterviewAce
                </span>
              </NavLink>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="topnav-underline"
                          className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Desktop Right - Empty */}
            <div className="hidden md:flex items-center gap-3"></div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl glass hover:bg-muted/50 transition-colors"
            >
              {mobileOpen ? <X className="h-5 w-5 text-foreground" /> : <Menu className="h-5 w-5 text-foreground" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="md:hidden glass-strong border-b border-border/50"
        >
          <div className="px-4 py-3 space-y-1">
            {navLinks.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </div>
        </motion.div>
      )}
    </header>
  );
};

export default TopNav;
