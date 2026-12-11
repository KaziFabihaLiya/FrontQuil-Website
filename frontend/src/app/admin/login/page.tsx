"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";
import { adminApi } from "@/lib/adminApi";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Please enter your staff username and password.");
      return;
    }

    setLoading(true);
    const res = await adminApi.login(username, password);
    setLoading(false);

    if (!res.ok) {
      setError(res.error || "Invalid credentials.");
      return;
    }

    router.replace("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-soft px-4">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-surface p-8">
        <div className="space-y-2 text-center">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Staff Workspace Sign In
          </h1>
          <p className="text-xs text-muted">
            Restricted to authorised FrontQuil &amp; ASCEND staff.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-md border border-[#FECACA] bg-[#FEE2E2] p-3 text-sm font-medium text-[#B91C1C]"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="login-username" label="Username" required>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand-primary focus:outline-none"
            />
          </FormField>

          <FormField id="login-password" label="Password" required>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand-primary focus:outline-none"
            />
          </FormField>

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="text-center text-xs">
          <Link href="/" className="text-brand-primary hover:underline">
            ← Return to FrontQuil public site
          </Link>
        </div>
      </div>
    </div>
  );
}
