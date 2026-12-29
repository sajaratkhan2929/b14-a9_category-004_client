"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type GoogleButtonProps = {
  role?: "customer" | "vendor";
};

export function GoogleButton({ role }: GoogleButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleGoogle() {
    setLoading(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
      errorCallbackURL: "/sign-in",
      ...(role ? { additionalData: { role } } : {}),
    });
    if (error) {
      toast.error(error.message ?? "Google sign-in failed");
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={handleGoogle}
      disabled={loading}
    >
      {loading ? "Redirecting..." : "Continue with Google"}
    </Button>
  );
}
