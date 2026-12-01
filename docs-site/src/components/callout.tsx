import { AlertTriangle, Banknote, Info } from "lucide-react";
import type { ReactNode } from "react";

type Tone = "note" | "warning" | "money";

const styles: Record<Tone, { box: string; icon: string; title: string; Icon: typeof Info }> = {
  note: { box: "bg-white ring-rule text-ink", icon: "text-ink-muted", title: "!text-ink", Icon: Info },
  warning: { box: "bg-brand-wash ring-brand/55 text-ink", icon: "text-brand-ink", title: "!text-ink", Icon: AlertTriangle },
  money: {
    box: "surface-dark bg-coal-900 ring-coal-700 text-mist-strong [&_a]:!text-white [&_.inline-code]:!bg-white/10 [&_.inline-code]:!text-white [&_.inline-code]:!shadow-none",
    icon: "text-brand",
    title: "!text-white",
    Icon: Banknote,
  },
};

/** Aviso destacado. `money` é reservado a operações que movimentam dinheiro real. */
export function Callout({ tone = "note", title, children }: { tone?: Tone; title: string; children: ReactNode }) {
  const { box, icon, title: titleColor, Icon } = styles[tone];
  return (
    <aside className={`mt-6 flex max-w-[68ch] gap-3.5 rounded-lg px-5 py-4 ring-1 ring-inset ${box}`}>
      <Icon aria-hidden className={`mt-[3px] size-[18px] shrink-0 ${icon}`} strokeWidth={2} />
      <div className="text-[0.9375rem] leading-relaxed">
        <p className={`!mt-0 font-semibold ${titleColor}`}>{title}</p>
        <div className="mt-1 [&_p]:!mt-0 [&_p]:max-w-none [&_p]:!text-inherit">{children}</div>
      </div>
    </aside>
  );
}
