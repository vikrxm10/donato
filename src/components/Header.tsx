"use client";

import { useAppStore } from "@/lib/store";
import { Sun, Moon, ShieldAlert, Laptop, User, Heart, Settings, LayoutDashboard, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function Header() {
  const { user, setUser, darkMode, toggleDarkMode, setToast } = useAppStore();
  const router = useRouter();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Sync user state from cookies on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "read_session_cookie_mock_flag" }), // Let's check session
        }).catch(() => null);
        
        if (res && res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (e) {}
    };
    // Initialize mock session check
    const cookies = typeof document !== "undefined" ? document.cookie : "";
    if (cookies.includes("donato-session-token")) {
      // Decode user role from cookie if possible, otherwise we default to letting switcher manage it
    }
  }, [setUser]);

  const handleRoleSwitch = async (roleEmail: string, roleName: string) => {
    setDropdownOpen(false);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: roleEmail, password: "password123" }),
      });
      const data = await res.json();

      if (res.ok) {
        setUser(data.user);
        setToast({ message: `Logged in as ${roleName} (${data.user.role})`, type: "success" });
        
        // Redirect to corresponding dashboard
        if (data.user.role === "ADMIN") router.push("/admin");
        else if (data.user.role === "NGO") router.push("/ngo");
        else if (data.user.role === "BENEFICIARY") router.push("/beneficiary");
        else router.push("/donor");
      } else {
        setToast({ message: data.error || "Login simulation failed", type: "error" });
      }
    } catch (e) {
      setToast({ message: "Network error during role simulation", type: "error" });
    }
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setToast({ message: "Logged out successfully", type: "success" });
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 w-full glass border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-2.5">
          <span className="w-9 h-9 bg-primary text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-md shadow-primary/20">
            D
          </span>
          <span className="font-extrabold text-xl tracking-tight text-foreground">
            DONATO<span className="text-secondary">.</span>
          </span>
        </Link>

        {/* Global navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          <Link href="/" className={`text-sm font-medium hover:text-primary transition-colors ${pathname === "/" ? "text-primary" : "text-muted-foreground"}`}>
            Home
          </Link>
          <Link href="/donor" className={`text-sm font-medium hover:text-primary transition-colors ${pathname.startsWith("/donor") ? "text-primary" : "text-muted-foreground"}`}>
            Explore Causes
          </Link>
        </nav>

        {/* Action controls */}
        <div className="flex items-center space-x-4">
          {/* Dark Mode toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors border border-border/40"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-accent" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Quick Role Simulator dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/15 border border-primary/20 text-primary rounded-xl text-xs font-semibold tracking-wide transition-all duration-200"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>TEST ROLES</span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2.5 w-60 bg-card border border-border shadow-2xl rounded-2xl p-2 z-50 animate-scale-in">
                <div className="px-3 py-2 border-b border-border/40">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    Quick Role Switcher
                  </p>
                </div>
                <div className="py-1.5 space-y-0.5">
                  <button
                    onClick={() => handleRoleSwitch("donor1@donato.com", "Ananya (Donor)")}
                    className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-xl text-left transition-colors"
                  >
                    <Heart className="w-4 h-4 text-primary shrink-0" />
                    <div>
                      <p className="font-semibold leading-none">Donor Dashboard</p>
                      <p className="text-[10px] text-muted-foreground">Browse & Donate</p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleRoleSwitch("hope@donato.com", "Hope Foundation (NGO)")}
                    className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-xl text-left transition-colors"
                  >
                    <Laptop className="w-4 h-4 text-secondary shrink-0" />
                    <div>
                      <p className="font-semibold leading-none">NGO Dashboard</p>
                      <p className="text-[10px] text-muted-foreground">Manage campaigns & SaaS billing</p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleRoleSwitch("ben1@donato.com", "Ramesh (Beneficiary)")}
                    className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-xl text-left transition-colors"
                  >
                    <User className="w-4 h-4 text-accent shrink-0" />
                    <div>
                      <p className="font-semibold leading-none">Beneficiary Profile</p>
                      <p className="text-[10px] text-muted-foreground">Request funds & upload proof</p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleRoleSwitch("admin@donato.com", "Vikram (Admin)")}
                    className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-xl text-left transition-colors"
                  >
                    <ShieldAlert className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div>
                      <p className="font-semibold leading-none">Admin Control Panel</p>
                      <p className="text-[10px] text-muted-foreground">Reconciliation & Fraud Checks</p>
                    </div>
                  </button>
                </div>

                {user && (
                  <div className="border-t border-border/40 mt-1.5 pt-1.5">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-xl text-left transition-colors"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span className="font-semibold">Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Active User profile details */}
          {user ? (
            <Link
              href={
                user.role === "ADMIN"
                  ? "/admin"
                  : user.role === "NGO"
                  ? "/ngo"
                  : user.role === "BENEFICIARY"
                  ? "/beneficiary"
                  : "/donor"
              }
              className="flex items-center space-x-2 px-3 py-1.5 bg-muted rounded-xl border border-border/30 hover:border-border/80 transition-all duration-200"
            >
              <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs uppercase">
                {user.name.charAt(0)}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-foreground max-w-[100px] truncate">
                {user.name}
              </span>
            </Link>
          ) : (
            <button
              onClick={() => handleRoleSwitch("donor1@donato.com", "Ananya (Donor)")}
              className="text-xs px-4 py-2 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl transition-all duration-200 shadow-md shadow-primary/10 hover:scale-[1.02]"
            >
              Get Started
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
