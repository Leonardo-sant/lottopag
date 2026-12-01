"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const SpyContext = createContext<string | null>(null);

/**
 * Acompanha qual seção (elementos com `data-spy` e id) está sendo lida.
 * A seção ativa é a última cujo topo já passou de ~30% da janela.
 */
export function SpyProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    function measure() {
      frame = 0;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-spy][id]"));
      const line = Math.min(window.innerHeight * 0.3, 260);
      let current: string | null = null;
      for (const section of sections) {
        if (section.getBoundingClientRect().top - line <= 0) current = section.id;
      }
      // No fim da página, a última seção curta também precisa acender.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && sections.length) {
        current = sections[sections.length - 1].id;
      }
      setActive(current);
    }
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <SpyContext.Provider value={active}>{children}</SpyContext.Provider>;
}

export function useActiveSection() {
  return useContext(SpyContext);
}
