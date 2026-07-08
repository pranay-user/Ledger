import { useEffect, useState } from "react";
import { Users, Package, AlertTriangle, ReceiptText, IndianRupee, Clock } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";
import AssistantWidget from "../components/AssistantWidget";
import api from "../services/api";

const COLORS = ["#B9862F", "#1F3B33", "#A6402F", "#2E5347", "#5B6660", "#D9A94F"];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/reports/dashboard")
      .then(({ data }) => setStats(data.stats))
      .catch(() => setError("Could not load dashboard stats"));
  }, []);

  const statusData = stats
    ? Object.entries(stats.statusBreakdown).map(([name, value]) => ({ name: name.replace("_", " "), value }))
    : [];

  return (
    <AppLayout title="Dashboard">
      <div className="pt-4 md:pt-2">
        {error && <p className="text-stamp-red text-sm mb-4">{error}</p>}

        {!stats ? (
          <p className="text-slate text-sm">Loading…</p>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Customers" value={stats.totalCustomers} icon={Users} tone="pine" />
              <StatCard label="Products/Services" value={stats.totalProducts} icon={Package} tone="pine" />
              <StatCard
                label="Low stock"
                value={stats.lowStockCount}
                icon={AlertTriangle}
                tone="red"
                sub={stats.lowStockCount > 0 ? "Needs restocking" : "All good"}
              />
              <StatCard
                label="Orders (30d)"
                value={stats.ordersLast30Days}
                icon={ReceiptText}
                tone="gold"
              />
              <StatCard
                label="Revenue (30d)"
                value={`₹${stats.revenueLast30Days.toLocaleString("en-IN")}`}
                icon={IndianRupee}
                tone="pine"
                sub="Paid orders only"
              />
              <StatCard label="Pending orders" value={stats.pendingOrders} icon={Clock} tone="gold" />
              <StatCard
                label="Unpaid invoices"
                value={stats.unpaidOrders}
                icon={AlertTriangle}
                tone="red"
              />
            </div>

            <div className="mt-8 bg-white border border-line rounded-xl p-6">
              <h3 className="font-display font-semibold text-ink mb-4">Order status (last 30 days)</h3>
              {statusData.length === 0 ? (
                <p className="text-sm text-slate">No orders yet — orders you create will show up here.</p>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                        {statusData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <AssistantWidget />
    </AppLayout>
  );
}
