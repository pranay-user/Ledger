import { useEffect, useState } from "react";
import { Sparkles, RefreshCw } from "lucide-react";
import AppLayout from "../components/AppLayout";
import AssistantWidget from "../components/AssistantWidget";
import api from "../services/api";

export default function Insights() {
  const [insights, setInsights] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/reports/insights");
      setInsights(data.insights);
      setStats(data.stats);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <AppLayout title="AI Insights">
      <div className="pt-4 md:pt-2 max-w-2xl">
        <div className="bg-white border border-line rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-gold" />
              <h3 className="font-display font-semibold text-ink">Last 30 days, in plain language</h3>
            </div>
            <button onClick={load} disabled={loading} className="text-slate hover:text-pine">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-slate">Analyzing your business data…</p>
          ) : (
            <p className="text-sm text-ink leading-relaxed whitespace-pre-wrap">{insights}</p>
          )}
        </div>

        {stats && (
          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="bg-white border border-line rounded-xl p-4">
              <p className="text-xs text-slate font-mono-tab uppercase">Revenue (30d)</p>
              <p className="font-display text-xl font-semibold text-ink">₹{stats.revenueLast30Days}</p>
            </div>
            <div className="bg-white border border-line rounded-xl p-4">
              <p className="text-xs text-slate font-mono-tab uppercase">Orders (30d)</p>
              <p className="font-display text-xl font-semibold text-ink">{stats.ordersLast30Days}</p>
            </div>
            <div className="bg-white border border-line rounded-xl p-4">
              <p className="text-xs text-slate font-mono-tab uppercase">Unpaid orders</p>
              <p className="font-display text-xl font-semibold text-stamp-red">{stats.unpaidOrdersCount}</p>
            </div>
            <div className="bg-white border border-line rounded-xl p-4">
              <p className="text-xs text-slate font-mono-tab uppercase">Cancelled</p>
              <p className="font-display text-xl font-semibold text-ink">{stats.cancelledOrdersCount}</p>
            </div>
          </div>
        )}
      </div>
      <AssistantWidget />
    </AppLayout>
  );
}
