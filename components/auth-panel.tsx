"use client";

import { FormEvent, useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function AuthPanel() {
  const { signUpWithEmailPassword, signInWithEmailPassword, isConfigured } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const queryMode = searchParams.get("mode");
    if (queryMode === "signup" || queryMode === "login") {
      setMode(queryMode);
    }
  }, [searchParams]);

  const onCredentialsSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === "signup") {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }

        await signUpWithEmailPassword(email, password);
        setMessage("Account created. Verify your email, then log in with your password.");
      } else {
        await signInWithEmailPassword(email, password);
        setMessage("Signed in successfully. Redirecting...");
        router.push("/");
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full border-border/80 bg-card/95 shadow-xl shadow-black/20">
      <CardHeader>
        <CardTitle>Sign up or login to sync analytics</CardTitle>
        <CardDescription>
          Analyze without login. Authentication unlocks cloud history and dashboard records.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {!isConfigured ? (
          <p className="text-sm text-destructive">
            Supabase environment variables are missing. Configure them in `.env.local`.
          </p>
        ) : null}

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant={mode === "login" ? "default" : "outline"}
            onClick={() => {
              setMode("login");
              setMessage(null);
              setError(null);
            }}
            disabled={loading}
          >
            Login
          </Button>
          <Button
            type="button"
            variant={mode === "signup" ? "default" : "outline"}
            onClick={() => {
              setMode("signup");
              setMessage(null);
              setError(null);
            }}
            disabled={loading}
          >
            Sign Up
          </Button>
        </div>

        <form className="space-y-2" onSubmit={onCredentialsSubmit}>
          <Input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
          />
          <Input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
          />
          {mode === "signup" ? (
            <Input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm password"
            />
          ) : null}
          <Button type="submit" disabled={loading || !isConfigured} className="w-full gap-2">
            <KeyRound className="h-4 w-4" />
            {mode === "signup" ? "Create Account" : "Login with Email"}
          </Button>
        </form>

        {message ? <p className="text-sm text-primary">{message}</p> : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </CardContent>
    </Card>
  );
}
