"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { useNewsletterSubscribe } from "@/components/newsletter-form";
import { cn } from "@/lib/utils";

/**
 * End-of-post signup, written as a short personal note rather than a
 * marketing box. Rendered once, after the post body.
 */
export function PostNewsletterNote({ className }: { className?: string }) {
  const [state, formAction, isPending] = useNewsletterSubscribe();
  const inputId = useId();
  const errorId = useId();
  // Controlled so the address survives React's form reset after an error.
  const [email, setEmail] = useState("");
  const hasError = state.status === "error" && Boolean(state.message);

  return (
    <section
      aria-labelledby={`${inputId}-heading`}
      className={cn("not-prose mt-16", className)}
    >
      <div className="flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="font-serif text-xl italic text-muted-foreground">
          fin
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="mx-auto mt-8 max-w-[560px]">
        <h2
          id={`${inputId}-heading`}
          className="font-serif text-[1.625rem] leading-[1.35] tracking-tight text-foreground"
        >
          Thanks for reading to the end.
        </h2>
        <p className="mt-3.5 text-[15px] leading-[1.7] text-foreground/75">
          I write when I have built something worth explaining, usually about AI
          agents and building for the web. If you want the next one, leave your
          email and I will send it the day it goes up. That is the only email
          you will get from me.
        </p>

        <div aria-live="polite" className="mt-7">
          {state.status === "success" ? (
            <p className="font-serif text-xl italic leading-snug text-foreground">
              You&rsquo;re on the list. I&rsquo;ll send the next one the day it
              goes up.
            </p>
          ) : (
            <form
              action={formAction}
              className="grid grid-cols-1 items-center gap-x-4 sm:grid-cols-[minmax(0,1fr)_auto]"
            >
              <label
                htmlFor={inputId}
                className="mb-1.5 text-xs text-muted-foreground sm:col-span-2"
              >
                Your email
              </label>
              <input
                id={inputId}
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={isPending}
                aria-invalid={hasError || undefined}
                aria-describedby={hasError ? errorId : undefined}
                className={cn(
                  "h-11 w-full min-w-0 rounded-none border-0 border-b bg-transparent p-0 text-base text-foreground",
                  "border-foreground/20 placeholder:text-muted-foreground/60",
                  "transition-[border-color,box-shadow] outline-none",
                  "focus-visible:border-primary focus-visible:shadow-[0_1px_0_0_var(--primary)]",
                  "aria-invalid:border-destructive disabled:opacity-60",
                )}
              />
              {hasError ? (
                <p
                  id={errorId}
                  role="alert"
                  className="mt-2 text-sm text-destructive sm:col-start-1 sm:row-start-3 dark:text-red-400"
                >
                  {state.message}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={isPending}
                className={cn(
                  "-mx-1 mt-3 inline-flex h-11 items-center justify-self-start rounded-sm px-1 text-[15px] font-medium text-primary sm:col-start-2 sm:row-start-2 sm:mt-0",
                  "underline-offset-4 transition-colors hover:underline",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  "disabled:cursor-wait disabled:no-underline disabled:opacity-70",
                )}
              >
                {isPending ? "Sending…" : "Send me the next one →"}
              </button>
            </form>
          )}
        </div>

        <div className="mt-8 flex items-center gap-3">
          <Image
            src="/_static/me.jpg"
            width={36}
            height={36}
            alt=""
            className="size-9 rounded-full ring-1 ring-border"
          />
          <div className="flex flex-col gap-0.5">
            <span className="font-serif text-[1.1875rem] italic leading-none text-foreground">
              Adarsha
            </span>
            <span className="text-xs text-muted-foreground">
              Nepal · unsubscribe any time
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
