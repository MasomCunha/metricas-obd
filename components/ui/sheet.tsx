"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: "left" | "right";
  className?: string;
  children: React.ReactNode;
}

/**
 * Drawer off-canvas leve, sem dependências (sem Radix/portal).
 * Overlay fixo com backdrop que fecha por clique e tecla Esc.
 */
function Sheet({
  open,
  onOpenChange,
  side = "left",
  className,
  children,
}: SheetProps) {
  const panelRef = React.useRef<HTMLDivElement>(null);

  // Fechar com Esc + bloquear scroll do body enquanto aberto.
  React.useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onOpenChange]);

  // Focar o painel ao abrir (acessibilidade de teclado).
  React.useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 animate-in fade-in-0"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      {/* Painel */}
      <div
        ref={panelRef}
        tabIndex={-1}
        className={cn(
          "absolute inset-y-0 flex w-72 max-w-[85%] flex-col bg-background shadow-lg outline-none animate-in duration-200",
          side === "left"
            ? "left-0 slide-in-from-left"
            : "right-0 slide-in-from-right",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

export { Sheet };
