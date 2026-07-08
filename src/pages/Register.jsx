import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const INDUSTRIES = [
  "Retail & Local Business",
  "Restaurant & Cafe",
  "Education",
  "Healthcare",
  "Hospitality",
  "Real Estate",
  "Manufacturing",
  "Agriculture",
  "Service Business",
];

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    businessName: "",
    industry: INDUSTRIES[0],
    ownerName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await register(form);
    if (res.success) navigate("/dashboard");
    else setError(res.message);
  };

  return (
    <div className="min-h-screen bg-paper ruled-paper flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white border border-line rounded-2xl shadow-sm p-8">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen size={22} className="text-pine" />
          <span className="font-display text-xl font-semibold text-ink">Ledger</span>
        </div>
        <p className="text-sm text-slate mb-6">Digitize your business operations in minutes</p>

        {error && (
          <div className="mb-4 text-sm text-stamp-red bg-stamp-red/10 border border-stamp-red/30 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-mono-tab uppercase tracking-wide text-slate">Business name</label>
            <input
              required
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
              placeholder="Sunrise Cafe"
            />
          </div>
          <div>
            <label className="text-xs font-mono-tab uppercase tracking-wide text-slate">Industry</label>
            <select
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40 bg-white"
            >
              {INDUSTRIES.map((i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-mono-tab uppercase tracking-wide text-slate">Your name</label>
            <input
              required
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
              placeholder="Priya Sharma"
            />
          </div>
          <div>
            <label className="text-xs font-mono-tab uppercase tracking-wide text-slate">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
              placeholder="you@business.com"
            />
          </div>
          <div>
            <label className="text-xs font-mono-tab uppercase tracking-wide text-slate">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
              placeholder="At least 6 characters"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pine text-paper font-medium py-2.5 rounded-lg hover:bg-pine-light transition-colors disabled:opacity-50"
          >
            {loading ? "Creating account…" : "Create business account"}
          </button>
        </form>

        <p className="text-sm text-slate mt-6 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-pine font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
