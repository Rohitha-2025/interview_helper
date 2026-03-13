import { NavLink as RouterNavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, Code, MessageCircle, User } from "lucide-react";

const tabs = [
  { to: "/home", icon: Brain, label: "Aptitude" },
  { to: "/technical", icon: Code, label: "Technical" },
  { to: "/gd-interview", icon: MessageCircle, label: "GD/Interview" },
  { to: "/profile", icon: User, label: "Profile" },
];

const BottomNav = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      <div className="glass-strong border-t border-border/50">
        <div className="flex items-center justify-around max-w-lg mx-auto py-2">
          {tabs.map(({ to, icon: Icon, label }) => {
            const isActive = location.pathname === to || (to === "/home" && location.pathname === "/aptitude");
            return (
              <RouterNavLink key={to} to={to} className="relative flex flex-col items-center gap-0.5 px-4 py-1.5 group">
                {isActive && (
                  <motion.div
                    layoutId="bottomnav-active"
                    className="absolute inset-0 rounded-xl bg-primary/10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <Icon className={`h-5 w-5 relative z-10 transition-colors ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                <span className={`text-[10px] font-medium relative z-10 transition-colors ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`}>
                  {label}
                </span>
              </RouterNavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
