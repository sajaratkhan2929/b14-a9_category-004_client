"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

// Change this if your sign-in page lives at a different path.
const SIGN_IN_PATH = "/sign-in";

const fieldClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function BookingForm({ serviceId }: { serviceId: string }) {
  const { data: session, isPending } = authClient.useSession();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const role = (session?.user as { role?: string } | undefined)?.role;

  if (isPending) return <div className="h-48 animate-pulse rounded-lg bg-muted" />;

  if (!session) {
    return (
      <div className="rounded-lg bg-muted p-4 text-sm">
        <p>Please sign in as a customer to request this service.</p>
        <Link href={SIGN_IN_PATH} className={cn(buttonVariants(), "mt-3")}>
          Sign in
        </Link>
      </div>
    );
  }

  if (role && role !== "customer") {
    return (
      <p className="rounded-lg bg-muted p-4 text-sm">
        Only customer accounts can book services. You are signed in as a {role}.
      </p>
    );
  }

  if (sent) {
    return (
      <div className="rounded-lg bg-green-50 p-4 text-sm text-green-900">
        <p className="font-medium">Booking request sent</p>
        <p className="mt-1">The vendor will review it. You can track it in your dashboard.</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => setSent(false)}>
          Send another request
        </Button>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const payload = {
      serviceId,
      eventDate: String(form.get("eventDate") ?? ""),
      eventLocation: String(form.get("eventLocation") ?? "").trim(),
      message: String(form.get("message") ?? "").trim(),
    };

    if (!payload.eventDate) return toast.error("Please choose the event date");
    if (payload.eventDate < tomorrow) return toast.error("Event date must be in the future");
    if (payload.eventLocation.length < 2) return toast.error("Please enter the event location");

    setSubmitting(true);
    try {
      await apiFetch("/api/bookings", { method: "POST", body: JSON.stringify(payload) });
      toast.success("Booking request sent");
      formEl.reset();
      setSent(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send the request");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="eventDate">Event date</Label>
        <Input id="eventDate" name="eventDate" type="date" min={tomorrow} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="eventLocation">Event location</Label>
        <Input id="eventLocation" name="eventLocation" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="message">Message to the vendor</Label>
        <textarea id="message" name="message" rows={4} className={fieldClass} />
      </div>
      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? "Sending..." : "Send booking request"}
      </Button>
    </form>
  );
}