"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import Companies from "@/components/sections/Companies";
import Categories from "@/components/sections/Categories";
import Trending from "@/components/sections/Trending";
import Gamification from "@/components/sections/Gamification";
import Newsletter from "@/components/sections/Newsletter";

export default function Home() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={dark ? "dark" : ""}>
      <div className="cv-root min-h-screen bg-white dark:bg-[#0B0B14] text-[#0F0F1A] dark:text-white transition-colors duration-300">
        <Navbar dark={dark} setDark={setDark} menuOpen={menuOpen} setMenuOpen={setMenuOpen} scrolled={scrolled} />
        <Hero />
        <Companies />
        <Categories />
        <Trending />
        <Gamification />
        <Newsletter />
        <Footer />
      </div>
    </div>
  );
}
