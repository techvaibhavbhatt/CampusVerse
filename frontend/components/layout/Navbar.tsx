"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Menu, X, Moon, Sun, LogOut } from "lucide-react";
import { getAuthUser, clearAuthUser } from "@/lib/auth";
import type { AuthUser } from "@/lib/api";

type Props = {
  dark: boolean;
  setDark: (v: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  scrolled: boolean;
};

const navLinks = [
  { label: "Hackathons", href: "/category/hackathons" },
  { label: "Internships", href: "/category/internships" },
  { label: "Jobs", href: "/category/jobs" },
  { label: "Scholarships", href: "/category/scholarships" },
  { label: "Coding", href: "/category/coding" },
  { label: "Bookmarks", href: "/bookmarks" },
];

export default function Navbar({ dark, setDark, menuOpen, setMenuOpen, scrolled }: Props) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setUser(getAuthUser());
  }, []);

  function handleLogout() {
    clearAuthUser();
    setUser(null);
    router.push("/");
  }

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? "glass bg-white/70 dark:bg-[#0B0B14]/70 border-b border-black/5 dark:border-white/10" : ""}`}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <span className="cv-heading font-bold text-lg">CampusVerse</span>
        </Link>

        <div className="hidden lg:flex items-center gap-7 text-sm font-medium text-black/60 dark:text-white/60">
          {navLinks.map((item) => (
            <Link key={item.label} href={item.href} className="hover:text-[#6366F1] dark:hover:text-[#8B5CF6] transition-colors">
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => setDark(!dark)} className="w-9 h-9 rounded-full flex items-center justify-center border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/dashboard" className="text-xs font-semibold text-black/70 dark:text-white/70 hover:text-[#6366F1]">
  Hi, {user.name.split(" ")[0]}
</Link>
              <button
                onClick={handleLogout}
                className="w-9 h-9 rounded-full flex items-center justify-center border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                title="Log out"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <Link
              href="/signup"
              className="hidden sm:block px-4 py-2 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:shadow-lg hover:shadow-[#6366F1]/30 transition-all"
            >
              Get Started
            </Link>
          )}

          <button className="lg:hidden w-9 h-9 flex items-center justify-center" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="lg:hidden px-6 pb-4 flex flex-col gap-3 bg-white dark:bg-[#0B0B14] border-b border-black/5 dark:border-white/10">
          {navLinks.map((item) => (
            <Link key={item.label} href={item.href} className="text-sm font-medium py-1" onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
          {user ? (
            <button onClick={handleLogout} className="text-sm font-medium py-1 text-left text-[#EF4444]">
              Log out
            </button>
          ) : (
            <Link href="/signup" className="text-sm font-medium py-1" onClick={() => setMenuOpen(false)}>
              Get Started
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
