import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X, BookOpen } from "lucide-react";
import Sidebar from "./Sidebar";

export default function Topbar({ title }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="md:hidden sticky top-0 z-30 bg-pine text-paper px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="text-gold-light" />
          <span className="font-display font-semibold">Ledger</span>
        </div>
        <button onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu size={22} />
        </button>
      </header>

      <div className="hidden md:block px-8 pt-8 pb-2">
        <h1 className="font-display text-2xl font-semibold text-ink">{title}</h1>
      </div>
      <div className="md:hidden px-4 pt-4 pb-1">
        <h1 className="font-display text-xl font-semibold text-ink">{title}</h1>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-64">
            <div className="relative h-full">
              <button
                onClick={() => setOpen(false)}
                className="absolute top-5 right-[-40px] text-paper"
                aria-label="Close menu"
              >
                <X size={22} />
              </button>
              <Sidebar />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
