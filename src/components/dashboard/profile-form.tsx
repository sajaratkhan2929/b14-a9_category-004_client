"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { optimizeImageForUpload } from "@/lib/image-upload";

const fieldClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

interface ProfileUser {
  name: string;
  email: string;
  image?: string | null;
  businessName?: string | null;
  phone?: string | null;
  city?: string | null;
  bio?: string | null;
}

type ProfileRole = "vendor" | "customer" | "admin";

function ProfileFields({ user, role }: { user: ProfileUser; role: ProfileRole }) {
  const router = useRouter();
  const [name, setName] = useState(user.name ?? "");
  const [businessName, setBusinessName] = useState(user.businessName ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [city, setCity] = useState(user.city ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [linkingGoogle, setLinkingGoogle] = useState(false);

  async function handleLinkGoogle() {
    setLinkingGoogle(true);
    const { error } = await authClient.linkSocial({
      provider: "google",
      callbackURL: "/dashboard",
    });

    if (error) {
      setLinkingGoogle(false);
      toast.error(error.message ?? "Could not connect Google account");
    }
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const optimizedFile = await optimizeImageForUpload(file);
      const body = new FormData();
      body.set("file", optimizedFile);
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
    if (bio.length > 500) return toast.error("Bio must be 500 characters or fewer");

    setSaving(true);
    const { error } = await authClient.updateUser({
      name: trimmedName,
      image: image || null,
      phone: phone.trim(),
      city: city.trim(),
      bio: bio.trim(),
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
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border bg-card p-6 shadow-sm">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold">Profile details</h2>
          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium capitalize text-rose-800">
            {role}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your personal details and photo. Your role and subscription are managed by the platform.
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-xl border bg-background p-4">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="Profile" className="size-20 rounded-full border object-cover" />
        ) : (
          <div className="flex size-20 items-center justify-center rounded-full bg-rose-100 text-2xl font-semibold text-rose-800">
            {(name || user.email).charAt(0).toUpperCase()}
          </div>
        )}
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Profile photo</p>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
            <Camera className="size-4" />
            {uploading ? "Uploading..." : "Upload new photo"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFile}
              disabled={uploading}
            />
          </label>
          <p className="text-xs text-muted-foreground">Choose an image of any size. It will be optimized before upload.</p>
          {image && (
            <button
              type="button"
              onClick={() => setImage("")}
              className="text-xs text-muted-foreground underline"
            >
              Remove photo
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" value={user.email} disabled readOnly />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone number</Label>
          <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">City / location</Label>
          <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        {role === "vendor" && (
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="businessName">Business name</Label>
            <Input
              id="businessName"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio / about</Label>
        <textarea
          id="bio"
          rows={4}
          maxLength={500}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder={
            role === "vendor"
              ? "Tell couples about your studio and style..."
              : role === "admin"
                ? "Add a short admin profile description..."
                : "Tell vendors a little about yourself..."
          }
          className={fieldClass}
        />
        <p className="text-right text-xs text-muted-foreground">{bio.length} / 500</p>
      </div>

      <Button type="submit" disabled={saving || uploading}>
        {saving ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

export function ProfileForm({ role }: { role: ProfileRole }) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <div className="h-72 animate-pulse rounded-2xl bg-muted" />;
  if (!session) return <p>Please sign in to edit your profile.</p>;

  return <ProfileFields user={session.user} role={role} />;
}