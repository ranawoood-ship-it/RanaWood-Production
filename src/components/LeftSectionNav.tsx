"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

export const MAIN_SECTIONS = [
  { id: "product-shoot", number: "01", label: "Product Shoot" },
  { id: "wedding-shoot", number: "02", label: "Wedding Shoot" },
  { id: "social-media", number: "03", label: "Social Media Management" },
  { id: "filmmaking", number: "04", label: "Film Making & Documentary" },
  { id: "event-coverage", number: "05", label: "Event Coverage" },
] as const;

export function LeftSectionNav() {
  const [activeId, setActiveId] = useState<string>("product-shoot");
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    MAIN_SECTIONS.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveId(sec.id);
            }
          });
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const navigateTo = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      {/* Desktop Fixed / Collapsible Left Navigation Rail */}
      <aside
        aria-label="Portfolio Sections Navigation"
        className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 xl:flex xl:items-center"
      >
        <div
          className={`flex flex-col rounded-2xl border border-[#C9A44C]/30 bg-[#0B0B0B]/88 shadow-[0_12px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all duration-300 ${
            collapsed ? "w-12 items-center p-2" : "w-60 p-3"
          }`}
        >
          <div className="mb-2 flex w-full items-center justify-between border-b border-[#C9A44C]/20 pb-2">
            {!collapsed && (
              <span className="pl-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A44C]">
                5 Divisions
              </span>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand section menu" : "Collapse section menu"}
              className="rounded-full p-1 text-[#E8D6A3] transition hover:bg-[#C9A44C]/15"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="flex w-full flex-col gap-1.5">
            {MAIN_SECTIONS.map((sec) => {
              const isActive = activeId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => navigateTo(sec.id)}
                  title={sec.label}
                  className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#C9A44C]/25 to-[#C9A44C]/5 text-[#E8D6A3] shadow-[inset_2px_0_0_#C9A44C]"
                      : "text-[#F5F2EA]/70 hover:bg-[#171717] hover:text-[#F5F2EA]"
                  }`}
                >
                  <span
                    className={`font-serif text-xs font-semibold ${
                      isActive ? "text-[#C9A44C]" : "text-[#C9A44C]/60"
                    }`}
                  >
                    {sec.number}
                  </span>
                  {!collapsed && (
                    <span className="truncate text-xs font-medium tracking-wide">
                      {sec.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Tablet & Mobile Quick Sticky Section Bar */}
      <div className="sticky top-[74px] z-30 border-b border-[#C9A44C]/20 bg-[#0B0B0B]/90 backdrop-blur-md xl:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2.5 no-scrollbar">
          {MAIN_SECTIONS.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => navigateTo(sec.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-[#C9A44C] text-[#0B0B0B]"
                    : "border border-[#C9A44C]/25 bg-[#171717] text-[#E8D6A3]/85 hover:border-[#C9A44C]"
                }`}
              >
                <span className="mr-1.5 opacity-75">{sec.number}</span>
                {sec.label}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
