import { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send } from "lucide-react";
import api from "../services/api";

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your operations copilot. Ask me about low stock, recent orders, or unpaid invoices." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const newHistory = [...messages, { role: "user", content: text }];
    setMessages(newHistory);
    setInput("");
    setLoading(true);
    try {
      const { data } = await api.post("/chat/assistant", {
        message: text,
        history: newHistory.map((m) => ({ role: m.role, content: m.content })),
      });
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I couldn't process that just now. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 bg-pine text-paper rounded-full p-4 shadow-xl hover:bg-pine-light transition-colors"
          aria-label="Open AI assistant"
        >
          <Sparkles size={22} className="text-gold-light" />
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-40 w-[90vw] max-w-sm h-[70vh] max-h-[520px] bg-white border border-line rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-pine text-paper px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-gold-light" />
              <span className="font-display font-medium text-sm">Operations Copilot</span>
            </div>
            <button onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-sm whitespace-pre-wrap ${
                    m.role === "user" ? "bg-pine text-paper" : "bg-paper-dim text-ink"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-slate">Thinking…</div>}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-line p-3 flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask about stock, orders, revenue…"
              className="flex-1 text-sm px-3 py-2 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
            />
            <button
              onClick={send}
              disabled={loading}
              className="bg-gold text-white rounded-lg p-2 hover:bg-gold-light disabled:opacity-50"
              aria-label="Send"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
