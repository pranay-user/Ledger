import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Package,
  ReceiptText,
  ScanLine,
  Building2,
  Sparkles,
  LogOut,
  BookOpen,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/inventory", label: "Inventory", icon: Package },
  { to: "/orders", label: "Orders & Invoices", icon: ReceiptText },
  { to: "/scan", label: "Scan Documents", icon: ScanLine },
  { to: "/branches", label: "Branches", icon: Building2 },
  { to: "/insights", label: "AI Insights", icon: Sparkles },
];

export default function Sidebar() {
  const { user, business, logout } = useAuth();

  return (
    <aside className="hidden md:flex md:w-64 flex-col shrink-0 bg-pine text-paper h-screen sticky top-0">
      <div className="px-6 py-6 flex items-center gap-2 border-b border-white/10">
        <BookOpen size={22} className="text-gold-light" />
        <div>
          <p className="font-display font-semibold text-lg leading-none">Ledger</p>
          <p className="text-[11px] text-paper/60 mt-1 truncate max-w-[160px]">{business?.name || "Business Suite"}</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-white/10 text-gold-light font-medium"
                  : "text-paper/75 hover:bg-white/5 hover:text-paper"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <p className="text-xs text-paper/60 truncate">{user?.name}</p>
        <p className="text-[11px] text-paper/40 uppercase tracking-wide font-mono-tab">{user?.role}</p>
        <button
          onClick={logout}
          className="mt-3 flex items-center gap-2 text-xs text-paper/70 hover:text-stamp-red transition-colors"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}
