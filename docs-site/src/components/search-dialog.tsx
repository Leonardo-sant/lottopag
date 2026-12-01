"use client";

import { useRouter } from "next/navigation";
import { CornerDownLeft, FileText, Hash, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { searchIndex, type SearchEntry } from "@docs/content/nav";
import { MethodTag } from "./method-tag";

function fold(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function score(entry: SearchEntry, words: string[]) {
  const title = fold(entry.title);
  const haystack = `${title} ${fold(entry.detail)} ${entry.method ? fold(entry.method) : ""}`;
  if (!words.every((word) => haystack.includes(word))) return -1;
  let total = 0;
  for (const word of words) {
    if (title.startsWith(word)) total += 6;
    else if (title.includes(word)) total += 3;
    else total += 1;
  }
  return total + (entry.kind === "page" ? 1 : entry.kind === "endpoint" ? 0.5 : 0);
}

/** Busca da documentação (Ctrl/⌘ K): páginas, rotas e seções. */
export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const results = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    if (!words.length) return searchIndex.filter((entry) => entry.kind !== "topic").slice(0, 12);
    return searchIndex
      .map((entry) => ({ entry, s: score(entry, words) }))
      .filter((item) => item.s >= 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 12)
      .map((item) => item.entry);
  }, [query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function go(entry: SearchEntry | undefined) {
    if (!entry) return;
    onClose();
    setQuery("");
    setCursor(0);
    router.push(entry.href);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setCursor((value) => Math.min(value + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((value) => Math.max(value - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(results[cursor]);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      aria-label="Buscar na documentação"
      className="search-dialog m-0 mx-auto mt-[12vh] w-[min(640px,calc(100vw-32px))] max-w-none overflow-hidden rounded-xl bg-white p-0 text-ink shadow-[0_24px_60px_-12px_rgb(5_5_6/0.45)] ring-1 ring-rule"
    >
      <div className="flex items-center gap-3 border-b border-rule px-4">
        <Search aria-hidden className="size-[18px] text-ink-muted" strokeWidth={2} />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCursor(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Buscar rota, campo ou assunto (ex.: extrato, confirm, HMAC)"
          aria-label="Termo de busca"
          aria-controls="resultados-busca"
          aria-activedescendant={results[cursor] ? `resultado-${cursor}` : undefined}
          className="h-14 min-w-0 flex-1 bg-transparent text-[1rem] outline-none placeholder:text-ink-muted/80"
        />
        <kbd className="hidden rounded border border-rule px-1.5 py-0.5 font-sans text-[0.6875rem] text-ink-muted sm:inline">Esc</kbd>
      </div>

      <ul id="resultados-busca" role="listbox" aria-label="Resultados" className="max-h-[min(60vh,440px)] overflow-y-auto p-2">
        {results.length === 0 && (
          <li className="px-3 py-8 text-center text-[0.9375rem] text-ink-muted">
            Nada encontrado para “{query}”. Tente o caminho da rota (ex.: <span className="font-mono">/v1/balance</span>) ou um
            assunto (ex.: webhook).
          </li>
        )}
        {results.map((entry, index) => (
          <li
            key={`${entry.href}-${entry.title}`}
            id={`resultado-${index}`}
            role="option"
            aria-selected={index === cursor}
            onMouseMove={() => setCursor(index)}
            onClick={() => go(entry)}
            className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 ${index === cursor ? "bg-paper-2" : ""}`}
          >
            {entry.kind === "endpoint" && entry.method ? (
              <MethodTag method={entry.method} size="sm" />
            ) : entry.kind === "page" ? (
              <FileText aria-hidden className="size-4 shrink-0 text-ink-muted" strokeWidth={2} />
            ) : (
              <Hash aria-hidden className="size-4 shrink-0 text-ink-muted" strokeWidth={2} />
            )}
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-[0.9375rem] font-medium ${entry.kind === "endpoint" ? "font-mono text-[0.875rem]" : ""}`}>
                {entry.title}
              </span>
              <span className="block truncate text-[0.8125rem] text-ink-muted">{entry.detail}</span>
            </span>
            {index === cursor && <CornerDownLeft aria-hidden className="size-4 shrink-0 text-ink-muted" strokeWidth={2} />}
          </li>
        ))}
      </ul>
    </dialog>
  );
}
