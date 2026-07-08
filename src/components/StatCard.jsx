export default function StatCard({ label, value, sub, icon: Icon, tone = "pine" }) {
  const toneClasses = {
    pine: "text-pine bg-pine/10",
    gold: "text-gold bg-gold/10",
    red: "text-stamp-red bg-stamp-red/10",
  };

  return (
    <div className="bg-white border border-line rounded-xl p-5 flex items-start justify-between">
      <div>
        <p className="text-xs uppercase tracking-wide text-slate font-mono-tab">{label}</p>
        <p className="font-display text-2xl md:text-3xl font-semibold text-ink mt-1.5">{value}</p>
        {sub && <p className="text-xs text-slate mt-1">{sub}</p>}
      </div>
      {Icon && (
        <div className={`p-2.5 rounded-lg ${toneClasses[tone]}`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}
