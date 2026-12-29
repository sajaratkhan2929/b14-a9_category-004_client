"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function VendorBusinessSetup() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = businessName.trim();
    if (value.length < 2) {
      toast.error("Business name must be at least 2 characters");
      return;
    }

    setSaving(true);
    const { error } = await authClient.updateUser({ businessName: value });
    setSaving(false);

    if (error) {
      toast.error(error.message ?? "Could not save your business name");
      return;
    }

    toast.success("Business profile completed");
    router.refresh();
  }

  return (
    <section className="mx-auto w-full max-w-xl rounded-2xl border bg-card p-6 shadow-sm">
      <div className="mb-6 space-y-2">
        <h1 className="text-2xl font-semibold">Set up your vendor profile</h1>
        <p className="text-sm text-muted-foreground">
          Your Google account is connected. Add your business name to finish setting up your WedPlan vendor account.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="businessName">Business name</Label>
          <Input
            id="businessName"
            value={businessName}
            onChange={(event) => setBusinessName(event.target.value)}
            placeholder="e.g. Rosewood Photography"
            minLength={2}
            required
            autoFocus
          />
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Continue to vendor dashboard"}
        </Button>
      </form>
    </section>
  );
}
