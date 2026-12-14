import Link from "next/link";
import { Sparkles, Github } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-black/5 dark:border-white/10 py-10 px-6">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
            <Sparkles size={13} className="text-white" aria-hidden="true" />
          </div>
          <span className="cv-heading font-semibold text-sm">CampusVerse</span>
        </div>
        <p className="text-xs text-black/40 dark:text-white/40">
          © 2026 CampusVerse. Built for every student in India.
        </p>
        <Link
          href="https://github.com/techvaibhavbhatt"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="CampusVerse on GitHub"
          className="text-black/40 dark:text-white/40 hover:text-[#6366F1] transition-colors"
        >
          <Github size={16} aria-hidden="true" />
        </Link>
      </div>
    </footer>
  );
}