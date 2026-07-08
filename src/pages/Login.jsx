import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await login(form.email, form.password);
    if (res.success) navigate("/dashboard");
    else setError(res.message);
  };

  return (
    <div className="min-h-screen bg-paper ruled-paper flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white border border-line rounded-2xl shadow-sm p-8">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen size={22} className="text-pine" />
          <span className="font-display text-xl font-semibold text-ink">Ledger</span>
        </div>
        <p className="text-sm text-slate mb-6">Sign in to your business console</p>

        {error && (
          <div className="mb-4 text-sm text-stamp-red bg-stamp-red/10 border border-stamp-red/30 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pine text-paper font-medium py-2.5 rounded-lg hover:bg-pine-light transition-colors disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-sm text-slate mt-6 text-center">
          New here?{" "}
          <Link to="/register" className="text-pine font-medium hover:underline">
            Create your business account
          </Link>
        </p>
      </div>
    </div>
  );
}
