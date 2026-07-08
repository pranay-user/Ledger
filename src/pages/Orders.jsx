import { useEffect, useState, Fragment } from "react";
import { Plus, Sparkles, ChevronDown } from "lucide-react";
import AppLayout from "../components/AppLayout";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import AssistantWidget from "../components/AssistantWidget";
import api from "../services/api";

const STATUS_OPTIONS = ["pending", "confirmed", "in_progress", "ready", "delivered", "cancelled"];
const PAYMENT_OPTIONS = ["unpaid", "paid", "partial", "refunded"];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);
  const [aiError, setAiError] = useState("");
  const [expanded, setExpanded] = useState(null);

  const load = async () => {
    const { data } = await api.get("/orders");
    setOrders(data.orders);
  };

  useEffect(() => {
    load();
  }, []);

  const submitAi = async (e) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError("");
    setAiPreview(null);
    try {
      const { data } = await api.post("/orders/ai-create", { text: aiText });
      setAiPreview(data.order);
      setAiText("");
      load();
    } catch (err) {
      setAiError(err.response?.data?.message || "Couldn't understand that order — try rephrasing.");
    } finally {
      setAiLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    await api.put(`/orders/${id}/status`, { status });
    load();
  };

  const updatePayment = async (id, paymentStatus) => {
    await api.put(`/orders/${id}/payment`, { paymentStatus });
    load();
  };

  return (
    <AppLayout title="Orders & Invoices">
      <div className="pt-4 md:pt-2 flex justify-end mb-5">
        <button
          onClick={() => {
            setAiModalOpen(true);
            setAiPreview(null);
            setAiError("");
          }}
          className="flex items-center gap-2 bg-gold text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gold-light"
        >
          <Sparkles size={16} /> Create order from text
        </button>
      </div>

      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate font-mono-tab border-b border-line">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <Fragment key={o.id}>
                  <tr className="border-b border-line last:border-0 hover:bg-paper-dim/40">
                    <td className="px-4 py-3 font-mono-tab text-ink">{o.orderCode}</td>
                    <td className="px-4 py-3 text-ink">{o.customerName || "Walk-in"}</td>
                    <td className="px-4 py-3 font-mono-tab text-ink">₹{o.totalAmount}</td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                        className="bg-transparent text-xs border border-line rounded-full px-2 py-1"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s.replace("_", " ")}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.paymentStatus}
                        onChange={(e) => updatePayment(o.id, e.target.value)}
                        className="bg-transparent text-xs border border-line rounded-full px-2 py-1"
                      >
                        {PAYMENT_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setExpanded(expanded === o.id ? null : o.id)}
                        className="text-slate hover:text-pine"
                      >
                        <ChevronDown size={16} className={expanded === o.id ? "rotate-180 transition-transform" : "transition-transform"} />
                      </button>
                    </td>
                  </tr>
                  {expanded === o.id && (
                    <tr className="bg-paper-dim/30">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="text-xs text-slate mb-2">
                          {o.customerPhone && <span className="mr-4">📞 {o.customerPhone}</span>}
                          {o.deliveryAddress && <span>📍 {o.deliveryAddress}</span>}
                          {o.source === "ai_text" && (
                            <span className="ml-4 inline-flex items-center gap-1 text-gold">
                              <Sparkles size={11} /> created via AI from: "{o.originalText}"
                            </span>
                          )}
                        </div>
                        <table className="w-full text-xs">
                          <tbody>
                            {o.items.map((it, idx) => (
                              <tr key={idx}>
                                <td className="py-1">{it.name}</td>
                                <td className="py-1 text-slate">x{it.quantity}</td>
                                <td className="py-1 font-mono-tab">₹{it.unitPrice}</td>
                                <td className="py-1 font-mono-tab text-right">₹{(it.unitPrice * it.quantity).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate text-sm">
                    No orders yet. Try "Create order from text" — describe an order the way you'd type it in WhatsApp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={aiModalOpen} onClose={() => setAiModalOpen(false)} title="Create order from plain text" wide>
        <p className="text-sm text-slate mb-3">
          Type it the way a customer would message you — Gemini will match items to your catalog and structure the order.
        </p>
        <form onSubmit={submitAi} className="space-y-3">
          <textarea
            required
            rows={3}
            placeholder='e.g. "2 cold coffees and 1 sandwich for Priya, 9876543210, deliver to Banjara Hills"'
            value={aiText}
            onChange={(e) => setAiText(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
          <button
            type="submit"
            disabled={aiLoading}
            className="flex items-center gap-2 bg-gold text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gold-light disabled:opacity-50"
          >
            <Sparkles size={15} /> {aiLoading ? "Reading your order…" : "Parse & create order"}
          </button>
        </form>

        {aiError && (
          <div className="mt-4 text-sm text-stamp-red bg-stamp-red/10 border border-stamp-red/30 rounded-lg px-3 py-2">
            {aiError}
          </div>
        )}

        {aiPreview && (
          <div className="mt-4 border border-line rounded-lg p-4 bg-paper-dim/40">
            <p className="text-xs uppercase tracking-wide text-slate font-mono-tab mb-2">Order created</p>
            <p className="font-mono-tab text-ink mb-1">{aiPreview.orderCode}</p>
            <p className="text-sm text-ink mb-2">{aiPreview.customerName || "Walk-in"} · ₹{aiPreview.totalAmount}</p>
            <ul className="text-sm text-slate list-disc pl-5">
              {aiPreview.items.map((it, idx) => (
                <li key={idx}>
                  {it.name} × {it.quantity} — ₹{it.unitPrice}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
      <AssistantWidget />
    </AppLayout>
  );
}
