"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { docsMeta } from "@docs/content/nav";
import type { CodeLang, VarName } from "@docs/lib/request";

type Values = Partial<Record<VarName, string>>;

type Store = {
  lang: CodeLang;
  setLang: (lang: CodeLang) => void;
  /** Valores informados pelo leitor. Ficam só na memória da aba: nada é salvo nem enviado. */
  values: Values;
  setValue: (name: VarName, value: string) => void;
  clearValues: () => void;
  valuesOpen: boolean;
  setValuesOpen: (open: boolean) => void;
};

const DocsStore = createContext<Store | null>(null);
const LANG_KEY = "docs-lottopag:lang";

// A linguagem escolhida é só uma conveniência: fica no localStorage quando ele existe,
// senão em memória. Lida por useSyncExternalStore para não divergir na hidratação.
let memoryLang: CodeLang = "curl";
const langListeners = new Set<() => void>();

function readLang(): CodeLang {
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (saved === "curl" || saved === "node" || saved === "python") return saved;
  } catch {
    /* armazenamento bloqueado */
  }
  return memoryLang;
}

function writeLang(next: CodeLang) {
  memoryLang = next;
  try {
    window.localStorage.setItem(LANG_KEY, next);
  } catch {
    /* ignora */
  }
  langListeners.forEach((listener) => listener());
}

function subscribeLang(listener: () => void) {
  langListeners.add(listener);
  return () => {
    langListeners.delete(listener);
  };
}

export function DocsStoreProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribeLang, readLang, () => "curl" as CodeLang);
  const [values, setValues] = useState<Values>({});
  const [valuesOpen, setValuesOpen] = useState(false);

  const setLang = useCallback((next: CodeLang) => writeLang(next), []);

  const setValue = useCallback((name: VarName, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
  }, []);

  const clearValues = useCallback(() => setValues({}), []);

  const store = useMemo(
    () => ({ lang, setLang, values, setValue, clearValues, valuesOpen, setValuesOpen }),
    [lang, setLang, values, setValue, clearValues, valuesOpen],
  );

  return <DocsStore.Provider value={store}>{children}</DocsStore.Provider>;
}

export function useDocsStore() {
  const store = useContext(DocsStore);
  if (!store) throw new Error("useDocsStore fora do DocsStoreProvider");
  return store;
}

/** Valor efetivo de uma variável: o informado pelo leitor ou, para BASE_URL, o endereço real. */
export function effectiveValue(values: Values, name: VarName) {
  const value = values[name]?.trim();
  if (value) return value;
  if (name === "BASE_URL") return docsMeta.baseUrl;
  return "";
}
