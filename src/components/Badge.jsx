const STATUS_COLORS = {
  pending: "bg-gold/15 text-gold border-gold/40",
  confirmed: "bg-pine/10 text-pine border-pine/30",
  in_progress: "bg-pine/10 text-pine border-pine/30",
  ready: "bg-gold/15 text-gold border-gold/40",
  delivered: "bg-green-100 text-green-800 border-green-300",
  cancelled: "bg-stamp-red/10 text-stamp-red border-stamp-red/30",
  paid: "bg-green-100 text-green-800 border-green-300",
  unpaid: "bg-stamp-red/10 text-stamp-red border-stamp-red/30",
  partial: "bg-gold/15 text-gold border-gold/40",
  refunded: "bg-slate/10 text-slate border-slate/30",
};

export default function Badge({ value }) {
  const cls = STATUS_COLORS[value] || "bg-slate/10 text-slate border-slate/30";
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-mono-tab uppercase tracking-wide border ${cls}`}
    >
      {value?.replace("_", " ")}
    </span>
  );
}
