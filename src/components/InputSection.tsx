import type { ReactNode } from 'react';

interface InputSectionProps {
  title: string;
  warning?: string;
  children: ReactNode;
}

export function InputSection({ title, warning, children }: InputSectionProps) {
  return (
    <section className="flex flex-col gap-3 border-t border-ink/15 pt-4 first:border-t-0 first:pt-0">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/70">
        {title}
      </h3>
      <div className="flex flex-col gap-3">{children}</div>
      {warning && <p className="text-xs italic text-ink/80">{warning}</p>}
    </section>
  );
}
