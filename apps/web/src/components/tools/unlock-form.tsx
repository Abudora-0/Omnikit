"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { Alert, Button, Input, Label } from "@/components/ui/primitives";

export function UnlockForm({ onUnlocked }: { onUnlocked: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok) return onUnlocked();
      const data = await response.json().catch(() => ({}));
      setError(data.error || "Could not unlock.");
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-border bg-card p-5">
      <Label htmlFor="access-password">Access password</Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="access-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" disabled={busy || !password} className="h-11 shrink-0">
          <Lock className="h-4 w-4" /> Unlock
        </Button>
      </div>
      {error && <Alert variant="destructive">{error}</Alert>}
    </form>
  );
}
