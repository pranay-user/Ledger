import { useEffect, useState } from "react";
import { Plus, Trash2, Building2 } from "lucide-react";
import AppLayout from "../components/AppLayout";
import Modal from "../components/Modal";
import AssistantWidget from "../components/AssistantWidget";
import api from "../services/api";

const EMPTY = { name: "", address: "", phone: "" };

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const { data } = await api.get("/branches");
    setBranches(data.branches);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/branches", form);
      setForm(EMPTY);
      setModalOpen(false);
      load();
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Remove this branch?")) return;
    await api.delete(`/branches/${id}`);
    load();
  };

  return (
    <AppLayout title="Branches">
      <div className="pt-4 md:pt-2 flex justify-end mb-5">
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-pine text-paper px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-pine-light"
        >
          <Plus size={16} /> Add branch
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {branches.map((b) => (
          <div key={b.id} className="bg-white border border-line rounded-xl p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <Building2 size={18} className="text-pine" />
                <h3 className="font-display font-semibold text-ink">{b.name}</h3>
              </div>
              <button onClick={() => remove(b.id)} className="text-slate hover:text-stamp-red">
                <Trash2 size={15} />
              </button>
            </div>
            {b.address && <p className="text-sm text-slate mt-2">{b.address}</p>}
            {b.phone && <p className="text-sm text-slate font-mono-tab mt-1">{b.phone}</p>}
          </div>
        ))}
        {branches.length === 0 && (
          <p className="text-sm text-slate col-span-full text-center py-10">
            No branches yet. Add branches to standardize orders, inventory, and reporting across locations.
          </p>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add branch">
        <form onSubmit={submit} className="space-y-3">
          <input
            required
            placeholder="Branch name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
          <input
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
          <input
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pine text-paper font-medium py-2.5 rounded-lg hover:bg-pine-light disabled:opacity-50"
          >
            {loading ? "Saving…" : "Add branch"}
          </button>
        </form>
      </Modal>
      <AssistantWidget />
    </AppLayout>
  );
}
