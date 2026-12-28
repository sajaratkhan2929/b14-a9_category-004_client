"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { SERVICE_CATEGORIES, type VendorService } from "@/lib/types";

const MAX_IMAGES = 5;
const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const fieldClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ServiceForm({ service }: { service?: VendorService }) {
  const router = useRouter();
  const isEdit = Boolean(service);
  const [images, setImages] = useState<string[]>(service?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const room = MAX_IMAGES - images.length;
    if (files.length > room) toast.error(`You can upload up to ${MAX_IMAGES} images`);

    setUploading(true);
    const uploaded: string[] = [];
    for (const file of files.slice(0, room)) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: only JPG, PNG, WEBP or GIF images are allowed`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        toast.error(`${file.name} is larger than 2 MB`);
        continue;
      }
      try {
        const body = new FormData();
        body.set("file", file);
        const res = await fetch("/api/upload", { method: "POST", body });
        const json = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
        if (!res.ok || !json.url) throw new Error(json.message ?? "Image upload failed");
        uploaded.push(json.url);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Image upload failed");
      }
    }
    setImages((prev) => [...prev, ...uploaded]);
    setUploading(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      serviceName: String(form.get("serviceName") ?? "").trim(),
      category: String(form.get("category") ?? ""),
      description: String(form.get("description") ?? "").trim(),
      price: Number(form.get("price")),
      location: String(form.get("location") ?? "").trim(),
      images,
    };

    if (payload.serviceName.length < 3) return toast.error("Service name must be at least 3 characters");
    if (!payload.category) return toast.error("Please choose a category");
    if (payload.description.length < 20) return toast.error("Description must be at least 20 characters");
    if (!(payload.price > 0)) return toast.error("Please enter a valid price");
    if (payload.location.length < 2) return toast.error("Please enter a location");
    if (images.length === 0) return toast.error("Please upload at least one image");

    setSubmitting(true);
    try {
      await apiFetch(isEdit ? `/api/vendor/services/${service!._id}` : "/api/vendor/services", {
        method: isEdit ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      toast.success(isEdit ? "Service updated and sent for re-review" : "Service submitted for review");
      router.push("/dashboard/vendor/services");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the service");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="serviceName">Service name</Label>
        <Input id="serviceName" name="serviceName" defaultValue={service?.serviceName} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          name="category"
          defaultValue={service?.category ?? ""}
          required
          className={fieldClass}
        >
          <option value="" disabled>Select a category</option>
          {SERVICE_CATEGORIES.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea id="description" name="description" rows={5} defaultValue={service?.description} required className={fieldClass} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="price">Price (USD)</Label>
          <Input id="price" name="price" type="number" min={1} step="1" defaultValue={service?.price} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" name="location" defaultValue={service?.location} required />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Images (up to {MAX_IMAGES}, max 2 MB each)</Label>
        <div className="flex flex-wrap gap-3">
          {images.map((url) => (
            <div key={url} className="relative size-24 overflow-hidden rounded-lg border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="Uploaded preview" className="size-full object-cover" />
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((u) => u !== url))}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
                aria-label="Remove image"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
          {images.length < MAX_IMAGES && (
            <label className="flex size-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-xs text-muted-foreground hover:bg-muted">
              <ImagePlus className="size-5" />
              {uploading ? "Uploading..." : "Add image"}
              <input
                type="file"
                accept={ALLOWED_TYPES.join(",")}
                multiple
                className="hidden"
                onChange={handleFiles}
                disabled={uploading}
              />
            </label>
          )}
        </div>
      </div>

      {isEdit && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Saving changes sends this service back to the admin for review, and it stays hidden from
          customers until it is approved again.
        </p>
      )}

      <Button type="submit" disabled={submitting || uploading}>
        {submitting ? "Saving..." : isEdit ? "Save changes" : "Submit for review"}
      </Button>
    </form>
  );
}