"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GoogleButton } from "@/components/auth/google-button";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [googleLinkRequired, setGoogleLinkRequired] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");

    if (error === "account_not_linked" || params.get("googleLinkRequired") === "1") {
      setGoogleLinkRequired(true);
    } else if (error) {
      toast.error("Google sign-in could not be completed. Please try again.");
    }
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    setLoading(true);
    const { error } = await authClient.signIn.email({ email, password });

    if (error) {
      setLoading(false);
      toast.error(error.message ?? "Invalid email or password");
      return;
    }

    if (googleLinkRequired) {
      // The password proves control of the existing account. Only then do we
      // start an authenticated Google-link flow for the same email address.
      const { error: linkError } = await authClient.linkSocial({
        provider: "google",
        callbackURL: "/dashboard",
        errorCallbackURL: "/sign-in?googleLinkRequired=1",
        loginHint: email,
      });

      if (linkError) {
        setLoading(false);
        toast.error(linkError.message ?? "Could not connect this Google account");
      }
      return;
    }

    setLoading(false);
    toast.success("Signed in successfully");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{googleLinkRequired ? "Confirm your account" : "Welcome back"}</CardTitle>
          <CardDescription>
            {googleLinkRequired
              ? "This email already has a WedPlan account. Sign in with its password once to securely connect Google. You can use Google directly next time."
              : "Sign in to your WedPlan account"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput id="password" name="password" autoComplete="current-password" required />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? googleLinkRequired ? "Connecting Google..." : "Signing in..."
                : googleLinkRequired ? "Confirm password & continue with Google" : "Sign in"}
            </Button>
          </form>

          {!googleLinkRequired && <GoogleButton />}

          <p className="text-center text-sm text-muted-foreground">
            New here?{" "}
            <Link href="/sign-up" className="underline">
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
