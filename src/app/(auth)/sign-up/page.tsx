"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImagePlus } from "lucide-react";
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

type Role = "customer" | "vendor";

const MAX_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export default function SignUpPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("customer");
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      return toast.error("Only JPG, PNG, WEBP or GIF images are allowed");
    }
    if (file.size > MAX_BYTES) return toast.error("Image must be smaller than 2 MB");

    if (preview) URL.revokeObjectURL(preview);
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  function removePhoto() {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(null);
    setPreview(null);
  }

  async function uploadPhoto(file: File) {
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
      if (!res.ok || !json.url) throw new Error(json.message ?? "Image upload failed");

      const { error } = await authClient.updateUser({ image: json.url });
      if (error) throw new Error(error.message ?? "Could not save the photo");
    } catch (error) {
      toast.error(
        `${error instanceof Error ? error.message : "Photo upload failed"}. You can add a photo later in Profile Settings.`,
      );
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const businessName = String(form.get("businessName") ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (name.length < 2) return toast.error("Please enter your full name");
    if (role === "vendor" && businessName.length < 2) {
      return toast.error("Please enter your business name");
    }
    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
      return toast.error("Password must include at least one uppercase and one lowercase letter");
    }

    setLoading(true);
    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      role,
      ...(role === "vendor" ? { businessName } : {}),
    });

    if (error) {
      setLoading(false);
      toast.error(error.message ?? "Sign up failed");
      return;
    }

    if (photo) await uploadPhoto(photo);
    setLoading(false);

    toast.success("Account created. Welcome to WedPlan!");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
          <CardDescription>Join WedPlan as a customer or a vendor</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(["customer", "vendor"] as const).map((r) => (
              <Button
                key={r}
                type="button"
                variant={role === r ? "default" : "outline"}
                onClick={() => setRole(r)}
              >
                {r === "customer" ? "Customer" : "Vendor"}
              </Button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            {role === "vendor" && (
              <div className="space-y-2">
                <Label htmlFor="businessName">Business name</Label>
                <Input id="businessName" name="businessName" required />
              </div>
            )}

            <div className="space-y-2">
              <Label>Profile photo (optional)</Label>
              <div className="flex items-center gap-3">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Selected photo" className="size-14 rounded-full border object-cover" />
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <ImagePlus className="size-5" />
                  </div>
                )}
                <div className="space-y-1">
                  <label className="inline-flex cursor-pointer items-center rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
                    {photo ? "Change photo" : "Choose photo"}
                    <input
                      type="file"
                      accept={IMAGE_TYPES.join(",")}
                      className="hidden"
                      onChange={handlePhoto}
                      disabled={loading}
                    />
                  </label>
                  {photo && (
                    <button
                      type="button"
                      onClick={removePhoto}
                      className="block text-xs text-muted-foreground underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">JPG, PNG, WEBP or GIF, up to 2 MB.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput id="password" name="password" autoComplete="new-password" required />
              <p className="text-xs text-muted-foreground">At least 6 characters, including uppercase and lowercase letters.</p>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Sign up"}
            </Button>
          </form>

          <GoogleButton />

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/sign-in" className="underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}