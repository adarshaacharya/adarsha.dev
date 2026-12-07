import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { getMDXComponent } from "next-contentlayer2/hooks";
import { BlogComments } from "./blog/blog-comments";
import { BlogPostAuthor } from "./blog/blog-post-author";
import { PostNewsletterNote } from "./blog/post-newsletter-note";
import { ApiResponse } from "./blog/api-response";
import { BeforeAfter } from "./blog/before-after";
import { BlogChart } from "./blog/chart";
import { BlogDiagram } from "./blog/diagram";
import { Callout } from "./blog/callout";
import { CodeCompare } from "./blog/code-compare";
import { CodeBlock } from "./blog/code-block";
import { CollapsibleSection } from "./blog/collapsible-section";
import { DecisionOption, DecisionSplit } from "./blog/decision-split";
import { FileTree } from "./blog/file-tree";
import { Loop, LoopStep } from "./blog/loop";
import { Workflow, WorkflowCompare, WorkflowStep } from "./blog/workflow";
import { MappingRow, MappingTable } from "./blog/mapping-table";
import { Step, Steps } from "./blog/steps";
import { Takeaway, Takeaways } from "./blog/takeaways";
import { ReRenderScope } from "./blog/rerender-scope";
import { ScopeTable } from "./blog/scope-table";
import { SsoFlowStepper } from "./blog/sso-flow-stepper";
import { SsoSessionSimulator } from "./blog/sso-session-simulator";
import {
  FormStateLocationDiagram,
  StateLocationDiagram,
  StateLocationFlow,
  StateLocationNode,
  StateLocationPanel,
  StateLocationScope,
} from "./blog/state-location-diagram";
import { Command, Output, Terminal } from "./blog/terminal";
import { TweetEmbed } from "./blog/tweet-embed";

function CustomLink(props: { href: string; children: React.ReactNode }) {
  const { href, ...rest } = props;

  if (href.startsWith("/")) {
    return (
      <Link href={href} {...rest}>
        {props.children}
      </Link>
    );
  }

  if (href.startsWith("#")) {
    return <a {...props} />;
  }

  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}

function RoundedImage(props: { alt: string; src: string }) {
  return <Image {...props} alt={props.alt} className="rounded-lg" />;
}

const components = {
  Image: RoundedImage,
  a: CustomLink,
  ApiResponse,
  BeforeAfter,
  BlogChart,
  BlogDiagram,
  Callout,
  CodeCompare,
  CollapsibleSection,
  Command,
  DecisionOption,
  DecisionSplit,
  FileTree,
  Loop,
  LoopStep,
  Workflow,
  WorkflowCompare,
  WorkflowStep,
  MappingRow,
  MappingTable,
  Output,
  ReRenderScope,
  Step,
  Steps,
  ScopeTable,
  SsoFlowStepper,
  SsoSessionSimulator,
  FormStateLocationDiagram,
  StateLocationDiagram,
  StateLocationFlow,
  StateLocationNode,
  StateLocationPanel,
  StateLocationScope,
  Takeaway,
  Takeaways,
  Terminal,
  TweetEmbed,
  figure: CodeBlock,
};

export function Mdx({
  code,
  beforeNote,
}: {
  code: string;
  /** Rendered after the post body, just above the newsletter note. */
  beforeNote?: React.ReactNode;
}) {
  const Content = getMDXComponent(code);

  return (
    <React.Fragment>
      {/* https://github.com/tailwindlabs/tailwindcss-typography#overriding-max-width */}
      <article className="prose prose-slate dark:prose-invert prose-quoteless max-w-none">
        <React.Suspense fallback={null}>
          <Content components={components} />
        </React.Suspense>
      </article>
      {beforeNote}
      <PostNewsletterNote />
      <BlogPostAuthor />
      <BlogComments />
    </React.Fragment>
  );
}
