"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { registerUser } from "@/lib/api";
import { saveAuthUser } from "@/lib/auth";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [college, setCollege] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await registerUser(name, email, password, college);
      saveAuthUser(user);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cv-root min-h-screen bg-white flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <span className="cv-heading font-bold text-lg">CampusVerse</span>
        </Link>

        <h1 className="cv-heading text-2xl font-bold text-center mb-1">Create your account</h1>
        <p className="text-sm text-black/50 text-center mb-8">Start tracking hackathons, internships and more.</p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-black/10 text-sm outline-none focus:border-[#6366F1]"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-black/10 text-sm outline-none focus:border-[#6366F1]"
          />
          <input
            placeholder="College (optional)"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-black/10 text-sm outline-none focus:border-[#6366F1]"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-black/10 text-sm outline-none focus:border-[#6366F1]"
          />

          {error && <p className="text-xs text-[#EF4444]">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:shadow-lg transition-all disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <p className="text-xs text-center text-black/50 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-[#6366F1] font-semibold">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
