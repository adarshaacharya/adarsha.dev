import { generatePageMetadata } from "../seo";
import { AnimatedProjectsList } from "../../components/animated-projects-list";
import React from "react";
import { WEB_APPS, TOOLS } from "@/data/projects";
import { Separator } from "@/components/ui/separator";

export const metadata = generatePageMetadata({
  title: "Projects",
  description:
    "View some of my notable open source web apps, npm packages, cli tools and more.",
});

export default function Projects() {
  return (
    <div className="space-y-12">
      {/* Web Applications Section */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">Web apps, packages and tools I&apos;ve built and shipped.</p>
        </div>
        <h2 className="font-serif text-2xl tracking-tight pt-2">Web apps</h2>
        <AnimatedProjectsList projects={WEB_APPS} type="web-apps" />
      </section>

      <Separator />

      <section className="space-y-6">
        <h2 className="font-serif text-2xl tracking-tight">Tools and packages</h2>
        <AnimatedProjectsList projects={TOOLS} type="tools" />
      </section>
    </div>
  );
}
