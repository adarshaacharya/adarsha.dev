import { generatePageMetadata } from "../seo";
import { ProjectList } from "@/components/project-list";
import { WEB_APPS, TOOLS } from "@/data/projects";

export const metadata = generatePageMetadata({
  title: "Projects",
  description:
    "View some of my notable open source web apps, npm packages, cli tools and more.",
});

export default function Projects() {
  return (
    <div className="space-y-12">
      <div className="space-y-1 animate-fade-up motion-reduce:animate-none">
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight">
          Projects
        </h1>
        <p className="text-sm text-muted-foreground">
          Web apps, packages and tools I&apos;ve built and shipped.
        </p>
      </div>

      <section className="space-y-2">
        <SectionLabel title="Apps" count={WEB_APPS.length} />
        <ProjectList
          items={WEB_APPS.map((app) => ({
            title: app.title,
            summary: app.summary,
            year: app.year,
            href: app.demo ?? app.repo,
            repo: app.repo,
          }))}
        />
      </section>

      <section className="space-y-2">
        <SectionLabel title="Tools and packages" count={TOOLS.length} />
        <ProjectList
          items={TOOLS.map((tool) => ({
            title: tool.title,
            summary: tool.description,
            year: tool.year,
            href: tool.demo,
            repo: tool.repo,
            label: tool.kind,
          }))}
          delayOffset={WEB_APPS.length}
        />
      </section>
    </div>
  );
}

function SectionLabel({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-baseline gap-2 border-b border-border/60 pb-2">
      <h2 className="text-sm font-medium text-foreground">{title}</h2>
      <span className="font-mono text-xs tabular-nums text-muted-foreground/70">
        {String(count).padStart(2, "0")}
      </span>
    </div>
  );
}
