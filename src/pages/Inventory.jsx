import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, AlertTriangle } from "lucide-react";
import AppLayout from "../components/AppLayout";
import Modal from "../components/Modal";
import AssistantWidget from "../components/AssistantWidget";
import api from "../services/api";

const EMPTY = {
  name: "",
  sku: "",
  category: "General",
  price: "",
  stock: "",
  lowStockThreshold: "5",
  unit: "pcs",
  isService: false,
};

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const { data } = await api.get("/inventory");
    setProducts(data.products);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      sku: p.sku || "",
      category: p.category || "General",
      price: String(p.price ?? ""),
      stock: String(p.stock ?? ""),
      lowStockThreshold: String(p.lowStockThreshold ?? 5),
      unit: p.unit || "pcs",
      isService: !!p.isService,
    });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      ...form,
      price: parseFloat(form.price) || 0,
      stock: parseInt(form.stock) || 0,
      lowStockThreshold: parseInt(form.lowStockThreshold) || 5,
    };
    try {
      if (editingId) {
        await api.put(`/inventory/${editingId}`, payload);
      } else {
        await api.post("/inventory", payload);
      }
      setModalOpen(false);
      load();
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Remove this item from inventory?")) return;
    await api.delete(`/inventory/${id}`);
    load();
  };

  return (
    <AppLayout title="Inventory">
      <div className="pt-4 md:pt-2 flex justify-end mb-5">
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-pine text-paper px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-pine-light"
        >
          <Plus size={16} /> Add product/service
        </button>
      </div>

      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate font-mono-tab border-b border-line">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const low = !p.isService && p.stock <= p.lowStockThreshold;
                return (
                  <tr key={p.id} className="border-b border-line last:border-0 hover:bg-paper-dim/40">
                    <td className="px-4 py-3 font-medium text-ink">
                      {p.name}
                      {p.sku && <span className="ml-2 text-xs text-slate font-mono-tab">#{p.sku}</span>}
                    </td>
                    <td className="px-4 py-3 text-slate">{p.category}</td>
                    <td className="px-4 py-3 font-mono-tab text-ink">₹{p.price}</td>
                    <td className="px-4 py-3">
                      {p.isService ? (
                        <span className="text-slate text-xs">Service</span>
                      ) : (
                        <span className={`font-mono-tab flex items-center gap-1 ${low ? "text-stamp-red" : "text-ink"}`}>
                          {low && <AlertTriangle size={13} />}
                          {p.stock} {p.unit}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(p)} className="text-slate hover:text-pine p-1.5">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => remove(p.id)} className="text-slate hover:text-stamp-red p-1.5">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate text-sm">
                    No products yet. Add items here instead of tracking stock on paper.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit item" : "Add product/service"}>
        <form onSubmit={submit} className="space-y-3">
          <input
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder="SKU (optional)"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
            />
            <input
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              step="0.01"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
            />
            <input
              placeholder="Unit (pcs, kg, hr...)"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate">
            <input
              type="checkbox"
              checked={form.isService}
              onChange={(e) => setForm({ ...form, isService: e.target.checked })}
            />
            This is a service (no stock tracking)
          </label>
          {!form.isService && (
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="Current stock"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
              />
              <input
                type="number"
                placeholder="Low stock alert at"
                value={form.lowStockThreshold}
                onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                className="px-3 py-2.5 rounded-lg border border-line focus:outline-none focus:ring-2 focus:ring-gold/40"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pine text-paper font-medium py-2.5 rounded-lg hover:bg-pine-light disabled:opacity-50"
          >
            {loading ? "Saving…" : editingId ? "Save changes" : "Add item"}
          </button>
        </form>
      </Modal>
      <AssistantWidget />
    </AppLayout>
  );
}
