import { useEffect, useState } from "react";
import { Plus, Search, Trash2, Pencil } from "lucide-react";
import AppLayout from "../components/AppLayout";
import Modal from "../components/Modal";
import AssistantWidget from "../components/AssistantWidget";
import api from "../services/api";

const EMPTY = { name: "", phone: "", email: "", address: "", notes: "" };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const load = async (q = "") => {
    const { data } = await api.get("/customers", { params: { search: q } });
    setCustomers(data.customers);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({ name: c.name, phone: c.phone || "", email: c.email || "", address: c.address || "", notes: c.notes || "" });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await api.put(`/customers/${editingId}`, form);
      } else {
        await api.post("/customers", form);
      }
      setModalOpen(false);
      load(search);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Remove this customer record?")) return;
    await api.delete(`/customers/${id}`);
    load(search);
  };

  return (
    <AppLayout title="Customers">
      <div className="pt-4 md:pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email…"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40 bg-white text-sm"
          />
        </div>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 bg-pine text-paper px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-pine-light"
        >
          <Plus size={16} /> Add customer
        </button>
      </div>

      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate font-mono-tab border-b border-line">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3 hidden md:table-cell">Email</th>
                <th className="px-4 py-3 hidden lg:table-cell">Address</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0 hover:bg-paper-dim/40">
                  <td className="px-4 py-3 font-medium text-ink">{c.name}</td>
                  <td className="px-4 py-3 font-mono-tab text-slate">{c.phone || "—"}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-slate">{c.email || "—"}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-slate truncate max-w-[200px]">{c.address || "—"}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => openEdit(c)} className="text-slate hover:text-pine p-1.5">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(c.id)} className="text-slate hover:text-stamp-red p-1.5">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate text-sm">
                    No customers yet. Add your first customer to build a digital record instead of a paper register.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit customer" : "Add customer"}>
        <form onSubmit={submit} className="space-y-3">
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
          <input
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
          <input
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
          <input
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
          <textarea
            placeholder="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
            rows={3}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pine text-paper font-medium py-2.5 rounded-lg hover:bg-pine-light disabled:opacity-50"
          >
            {loading ? "Saving…" : editingId ? "Save changes" : "Add customer"}
          </button>
        </form>
      </Modal>
      <AssistantWidget />
    </AppLayout>
  );
}
