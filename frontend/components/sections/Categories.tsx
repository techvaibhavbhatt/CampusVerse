"use client";

import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { categories as baseCategories } from "@/data/categories";
import { getCategoryCounts } from "@/lib/api";

const slugMap: Record<string, string> = {
  Hackathons: "hackathons",
  Internships: "internships",
  Jobs: "jobs",
  "Remote Internships": "remote-internships",
  "Remote Jobs": "remote-jobs",
  Scholarships: "scholarships",
  "Coding Contests": "coding",
};

const backendCategoryKey: Record<string, string> = {
  Hackathons: "Hackathon",
  Internships: "Internship",
  Jobs: "Job",
  "Remote Internships": "Remote Internship",
  "Remote Jobs": "Remote Job",
  Scholarships: "Scholarship",
  "Coding Contests": "Coding",
};

export default function Categories() {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    getCategoryCounts()
      .then(setCounts)
      .catch(() => setCounts(null));
  }, []);

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="text-xs font-semibold text-[#6366F1] mb-2 tracking-wide uppercase">Categories</p>
          <h2 className="cv-heading text-3xl md:text-4xl font-bold">Find your lane</h2>
        </div>
        <Link
          href="/category/hackathons"
          className="hidden sm:flex items-center gap-1 text-sm font-semibold text-[#6366F1] hover:gap-2 transition-all"
        >
          View all <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {baseCategories.map(({ icon: Icon, name, color }, i) => {
          const backendKey = backendCategoryKey[name];
          const total = backendKey && counts ? counts[backendKey] ?? 0 : 0;
          const displayCount = counts === null ? "" : total > 0 ? total + " listed" : "Coming soon";

          return (
            <motion.div
              key={name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <Link
                href={"/category/" + (slugMap[name] || "hackathons")}
                className="group relative rounded-2xl border border-black/10 dark:border-white/10 p-6 hover:border-transparent hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer bg-white dark:bg-white/[0.03] block"
              >
                <div
                  className={
                    "w-11 h-11 rounded-xl bg-gradient-to-br " +
                    color +
                    " flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                  }
                >
                  <Icon size={18} className="text-white" aria-hidden="true" />
                </div>
                <h3 className="cv-heading font-semibold text-base mb-1">{name}</h3>
                <p className="text-xs text-black/40 dark:text-white/40 min-h-[1rem]">{displayCount}</p>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}