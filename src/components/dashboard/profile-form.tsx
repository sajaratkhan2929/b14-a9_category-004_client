"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const MAX_BYTES = 4 * 1024 * 1024;

interface ProfileUser {
  name: string;
  email: string;
  image?: string | null;
  businessName?: string | null;
}

function ProfileFields({ user, role }: { user: ProfileUser; role: "vendor" | "customer" }) {
  const router = useRouter();
  const [name, setName] = useState(user.name ?? "");
  const [businessName, setBusinessName] = useState(user.businessName ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_BYTES) return toast.error("Image must be smaller than 4 MB");

    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
      if (!res.ok || !json.url) throw new Error(json.message ?? "Image upload failed");
      setImage(json.url);
      toast.success("Photo uploaded. Save your changes to keep it.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) return toast.error("Name must be at least 2 characters");
    if (role === "vendor" && businessName.trim().length < 2) {
      return toast.error("Please enter your business name");
    }

    setSaving(true);
    const { error } = await authClient.updateUser({
      name: trimmedName,
      image: image || null,
      ...(role === "vendor" && { businessName: businessName.trim() }),
    });
    setSaving(false);

    if (error) {
      toast.error(error.message ?? "Could not save your profile");
      return;
    }
    toast.success("Profile updated");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-4">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="Profile" className="size-20 rounded-full border object-cover" />
        ) : (
          <div className="flex size-20 items-center justify-center rounded-full bg-muted text-2xl font-semibold">
            {(name || user.email).charAt(0).toUpperCase()}
          </div>
        )}
        <div className="space-y-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted">
            <ImagePlus className="size-4" />
            {uploading ? "Uploading..." : "Upload photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFile}
              disabled={uploading}
            />
          </label>
          {image && (
            <button
              type="button"
              onClick={() => setImage("")}
              className="block text-xs text-muted-foreground underline"
            >
              Remove photo
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={user.email} disabled readOnly />
        <p className="text-xs text-muted-foreground">Your email cannot be changed here.</p>
      </div>

      {role === "vendor" && (
        <div className="space-y-2">
          <Label htmlFor="businessName">Business name</Label>
          <Input
            id="businessName"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
          />
        </div>
      )}

      <Button type="submit" disabled={saving || uploading}>
        {saving ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

export function ProfileForm({ role }: { role: "vendor" | "customer" }) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  if (!session) return <p>Please sign in to edit your profile.</p>;

  return <ProfileFields user={session.user} role={role} />;
}