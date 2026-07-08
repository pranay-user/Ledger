import { useState, useRef } from "react";
import { UploadCloud, ScanLine, Save, RotateCcw } from "lucide-react";
import AppLayout from "../components/AppLayout";
import AssistantWidget from "../components/AssistantWidget";
import api from "../services/api";

const DOC_TYPES = [
  { value: "invoice", label: "Invoice / Bill" },
  { value: "receipt", label: "Receipt" },
  { value: "patient_record", label: "Patient record" },
  { value: "admission_form", label: "Admission form" },
  { value: "employee_record", label: "Employee record" },
  { value: "delivery_challan", label: "Delivery challan" },
];

export default function ScanDocuments() {
  const [preview, setPreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [mimeType, setMimeType] = useState("image/jpeg");
  const [docType, setDocType] = useState("invoice");
  const [extracted, setExtracted] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    setMimeType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      setImageBase64(reader.result);
      setExtracted(null);
      setSaved(false);
    };
    reader.readAsDataURL(file);
  };

  const scan = async () => {
    if (!imageBase64) return;
    setLoading(true);
    try {
      const { data } = await api.post("/documents/scan", {
        imageBase64,
        mimeType,
        docType,
      });
      setExtracted(data.extracted);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (key, value) => {
    setExtracted((prev) => ({ ...prev, [key]: value }));
  };

  const updateItem = (idx, key, value) => {
    setExtracted((prev) => {
      const items = [...(prev.items || [])];
      items[idx] = { ...items[idx], [key]: value };
      return { ...prev, items };
    });
  };

  const save = async () => {
    setLoading(true);
    try {
      await api.post("/documents/save", { extracted });
      setSaved(true);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPreview(null);
    setImageBase64(null);
    setExtracted(null);
    setSaved(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <AppLayout title="Scan Documents">
      <div className="pt-4 md:pt-2 grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-line rounded-xl p-6">
          <label className="text-xs font-mono-tab uppercase tracking-wide text-slate">Document type</label>
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="mt-1 mb-4 w-full px-3 py-2.5 rounded-lg border border-line bg-white"
          >
            {DOC_TYPES.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>

          {!preview ? (
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-line rounded-xl py-14 cursor-pointer hover:border-gold/50 transition-colors">
              <UploadCloud size={28} className="text-slate" />
              <span className="text-sm text-slate">Click to upload a photo or scan</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>
          ) : (
            <div>
              <img src={preview} alt="Document preview" className="w-full rounded-lg border border-line max-h-96 object-contain bg-paper-dim" />
              <div className="flex gap-2 mt-3">
                <button
                  onClick={scan}
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 bg-gold text-white py-2.5 rounded-lg text-sm font-medium hover:bg-gold-light disabled:opacity-50"
                >
                  <ScanLine size={16} /> {loading ? "Reading document…" : "Extract with AI"}
                </button>
                <button onClick={reset} className="px-3 py-2.5 border border-line rounded-lg text-slate hover:text-ink">
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-line rounded-xl p-6">
          <h3 className="font-display font-semibold text-ink mb-3">Extracted data</h3>
          {!extracted ? (
            <p className="text-sm text-slate">
              Upload a photo of a paper invoice, receipt, or form and extract it here. Review and edit before saving —
              nothing is stored until you confirm.
            </p>
          ) : (
            <div className="space-y-3 text-sm">
              {extracted.confidence !== undefined && extracted.confidence < 0.6 && (
                <p className="text-xs text-stamp-red bg-stamp-red/10 border border-stamp-red/30 rounded-lg px-3 py-2">
                  Low confidence extraction — please double check the fields below before saving.
                </p>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate">Party name</label>
                  <input
                    value={extracted.partyName || ""}
                    onChange={(e) => updateField("partyName", e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-line text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate">Date</label>
                  <input
                    value={extracted.date || ""}
                    onChange={(e) => updateField("date", e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-line text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate">Contact</label>
                <input
                  value={extracted.partyContact || ""}
                  onChange={(e) => updateField("partyContact", e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-line text-sm"
                />
              </div>

              {extracted.items && extracted.items.length > 0 && (
                <div>
                  <label className="text-xs text-slate">Line items</label>
                  <div className="space-y-2 mt-1">
                    {extracted.items.map((it, idx) => (
                      <div key={idx} className="grid grid-cols-4 gap-1.5">
                        <input
                          value={it.description || ""}
                          onChange={(e) => updateItem(idx, "description", e.target.value)}
                          className="col-span-2 px-2 py-1.5 rounded-lg border border-line text-xs"
                        />
                        <input
                          value={it.quantity ?? ""}
                          onChange={(e) => updateItem(idx, "quantity", e.target.value)}
                          placeholder="Qty"
                          className="px-2 py-1.5 rounded-lg border border-line text-xs"
                        />
                        <input
                          value={it.amount ?? ""}
                          onChange={(e) => updateItem(idx, "amount", e.target.value)}
                          placeholder="Amount"
                          className="px-2 py-1.5 rounded-lg border border-line text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate">Total amount</label>
                  <input
                    value={extracted.totalAmount ?? ""}
                    onChange={(e) => updateField("totalAmount", e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-line text-sm font-mono-tab"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate">Notes</label>
                  <input
                    value={extracted.notes || ""}
                    onChange={(e) => updateField("notes", e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-line text-sm"
                  />
                </div>
              </div>

              <button
                onClick={save}
                disabled={loading || saved}
                className="w-full flex items-center justify-center gap-2 bg-pine text-paper py-2.5 rounded-lg font-medium hover:bg-pine-light disabled:opacity-50"
              >
                <Save size={16} /> {saved ? "Saved to records" : loading ? "Saving…" : "Save to digital records"}
              </button>
            </div>
          )}
        </div>
      </div>
      <AssistantWidget />
    </AppLayout>
  );
}
