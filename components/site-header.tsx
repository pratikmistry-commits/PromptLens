"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { Button, buttonVariants } from "@/components/ui/button";

export function SiteHeader() {
  const { user, loading, signOut } = useAuth();
  const initial = (user?.email?.trim()?.[0] ?? user?.id?.[0] ?? "U").toUpperCase();

  return (
    <header className="sticky top-3 z-20 mt-3 rounded-2xl border border-border/80 bg-background/85 px-3 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur sm:px-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
          PromptLens
        </Link>

        <nav className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          <Link
            href="/dashboard"
            className={buttonVariants({ variant: "ghost", size: "sm", className: "h-8 px-2.5" })}
          >
            Dashboard
          </Link>

          {!loading && user ? (
            <>
              <div className="ml-auto flex min-w-0 items-center gap-2 rounded-md border border-border/80 bg-muted/40 px-2 py-1 sm:ml-0">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {initial}
                </span>
                <span className="hidden max-w-[150px] truncate text-xs text-muted-foreground lg:inline">
                  {user.email}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={() => void signOut()} className="h-8 gap-2">
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/dashboard?mode=login"
                className={buttonVariants({ variant: "outline", size: "sm", className: "h-8 px-3" })}
              >
                Login
              </Link>
              <Link
                href="/dashboard?mode=signup"
                className={buttonVariants({ size: "sm", className: "h-8 gap-2 px-3" })}
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

