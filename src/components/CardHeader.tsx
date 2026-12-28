import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface CardHeaderProps {
  icon: LucideIcon;
  title: string;
  sub?: string;
  right?: ReactNode;
}

export function CardHeader({ icon: Icon, title, sub, right }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-chip text-accent">
          <Icon size={16} />
        </span>
        <div className="min-w-0">
          <h2 className="truncate font-display text-base font-semibold leading-tight text-ink sm:text-lg">
            {title}
          </h2>
          {sub && <p className="truncate text-xs text-muted">{sub}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}
