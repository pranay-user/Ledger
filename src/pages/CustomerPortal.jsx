import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Search, Send, BookOpen, PackageCheck } from "lucide-react";
import Badge from "../components/Badge";
import api from "../services/api";

export default function CustomerPortal() {
  const { businessSlug } = useParams();
  const [orderCode, setOrderCode] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [businessName, setBusinessName] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);

  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const lookup = async (e) => {
    e.preventDefault();
    setLookupLoading(true);
    setLookupError("");
    try {
      const { data } = await api.post(`/chat/public/${businessSlug}/lookup`, {
        orderCode: orderCode.trim().toUpperCase(),
        phone: phone.trim(),
      });
      setOrder(data.order);
      setBusinessName(data.business.name);
      setMessages([
        { role: "assistant", content: `Found your order ${data.order.orderCode}. Ask me anything about it!` },
      ]);
    } catch (err) {
      setLookupError(err.response?.data?.message || "Could not find that order");
    } finally {
      setLookupLoading(false);
    }
  };

  const sendChat = async () => {
    const text = chatInput.trim();
    if (!text || chatLoading) return;
    const history = [...messages, { role: "user", content: text }];
    setMessages(history);
    setChatInput("");
    setChatLoading(true);
    try {
      const { data } = await api.post(`/chat/public/${businessSlug}/chat`, {
        message: text,
        orderCode: order.orderCode,
        phone: phone.trim(),
        history,
      });
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper ruled-paper flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <BookOpen size={22} className="text-pine" />
          <span className="font-display text-xl font-semibold text-ink">
            {businessName || "Customer Self-Service"}
          </span>
        </div>

        {!order ? (
          <div className="bg-white border border-line rounded-2xl p-6">
            <h2 className="font-display font-semibold text-ink mb-1">Track your order</h2>
            <p className="text-sm text-slate mb-4">Enter your order code and phone number to check status.</p>
            {lookupError && (
              <div className="mb-3 text-sm text-stamp-red bg-stamp-red/10 border border-stamp-red/30 rounded-lg px-3 py-2">
                {lookupError}
              </div>
            )}
            <form onSubmit={lookup} className="space-y-3">
              <input
                required
                placeholder="Order code (e.g. ORD-4F9K2A)"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-line font-mono-tab focus:outline-none focus:ring-2 focus:ring-gold/40"
              />
              <input
                required
                placeholder="Phone number used for the order"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full flex items-center justify-center gap-2 bg-pine text-paper py-2.5 rounded-lg font-medium hover:bg-pine-light disabled:opacity-50"
              >
                <Search size={16} /> {lookupLoading ? "Searching…" : "Find my order"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white border border-line rounded-2xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono-tab text-ink">{order.orderCode}</span>
                <Badge value={order.status} />
              </div>
              <div className="flex items-center gap-2 text-sm text-slate">
                <PackageCheck size={15} />
                Payment: <Badge value={order.paymentStatus} />
              </div>
              <ul className="text-sm text-ink mt-3 divide-y divide-line">
                {order.items.map((it, idx) => (
                  <li key={idx} className="py-1.5 flex justify-between">
                    <span>{it.name} × {it.quantity}</span>
                    <span className="font-mono-tab">₹{(it.unitPrice * it.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between font-medium text-ink pt-2 mt-1 border-t border-line">
                <span>Total</span>
                <span className="font-mono-tab">₹{order.totalAmount}</span>
              </div>
            </div>

            <div className="bg-white border border-line rounded-2xl flex flex-col h-96">
              <div className="px-4 py-3 border-b border-line font-display font-medium text-sm text-ink">
                Ask us anything
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                        m.role === "user" ? "bg-pine text-paper" : "bg-paper-dim text-ink"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {chatLoading && <div className="text-xs text-slate">Typing…</div>}
                <div ref={bottomRef} />
              </div>
              <div className="border-t border-line p-3 flex gap-2">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendChat()}
                  placeholder="e.g. When will my order arrive?"
                  className="flex-1 text-sm px-3 py-2 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
                />
                <button onClick={sendChat} className="bg-gold text-white rounded-lg p-2 hover:bg-gold-light">
                  <Send size={16} />
                </button>
              </div>
            </div>

            <button onClick={() => setOrder(null)} className="text-sm text-slate hover:text-ink w-full text-center">
              Look up a different order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
