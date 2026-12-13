import { ArrowUpRight, Github } from "lucide-react";

export type ProjectListItem = {
  title: string;
  summary: string;
  year: number;
  href: string;
  repo?: string;
  label?: string;
};

type Props = {
  items: ProjectListItem[];
  /** Offsets the entrance stagger so a second list continues after the first. */
  delayOffset?: number;
};

export function ProjectList({ items, delayOffset = 0 }: Props) {
  const sorted = [...items].sort((a, b) => b.year - a.year);

  return (
    <ul className="-mx-3">
      {sorted.map((item, idx) => {
        const showYear = idx === 0 || sorted[idx - 1].year !== item.year;

        return (
          <li
            key={item.title}
            style={{ animationDelay: `${(delayOffset + idx) * 45}ms` }}
            className="group relative grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-baseline gap-x-3 rounded-lg px-3 py-3 transition-colors duration-200 hover:bg-muted/50 animate-fade-up motion-reduce:animate-none"
          >
            <span
              className={`font-mono text-xs tabular-nums text-muted-foreground/70 ${
                showYear ? "" : "invisible"
              }`}
              aria-hidden={!showYear}
            >
              {item.year}
            </span>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[15px] font-medium text-foreground transition-colors group-hover:text-primary after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-primary"
                >
                  {item.title}
                </a>
                {item.label && (
                  <span className="rounded border border-border/70 px-1.5 py-px font-mono text-[10px] leading-4 text-muted-foreground">
                    {item.label}
                  </span>
                )}
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-primary opacity-0 -translate-x-1 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 motion-reduce:transition-none"
                />
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground leading-relaxed">
                {item.summary}
              </p>
            </div>

            {item.repo && item.repo !== item.href ? (
              <a
                href={item.repo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${item.title} source code`}
                className="relative z-10 self-center rounded-md p-1.5 text-muted-foreground/50 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
              >
                <Github className="h-4 w-4" />
              </a>
            ) : (
              <span />
            )}
          </li>
        );
      })}
    </ul>
  );
}
