import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ message: "Please sign in to upload images" }, { status: 401 });
  }
  if (session.user.isBlocked) {
    return NextResponse.json({ message: "Your account is blocked" }, { status: 403 });
  }

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ message: "Image upload is not configured" }, { status: 500 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ message: "No image file received" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ message: "Only JPG, PNG, WEBP or GIF images are allowed" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ message: "Image must be 4 MB or smaller" }, { status: 400 });
  }

  const body = new FormData();
  body.set("image", Buffer.from(await file.arrayBuffer()).toString("base64"));

    try {
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body,
    });
    const text = await res.text();
    let json: { data?: { url?: string; display_url?: string } } = {};
    try {
      json = JSON.parse(text);
    } catch {
      console.error("ImgBB non-JSON response:", res.status, text.slice(0, 300));
    }
    const url = json.data?.display_url ?? json.data?.url;
    if (!res.ok || !url) {
      console.error("ImgBB error:", res.status, text.slice(0, 300));
      return NextResponse.json({ message: "Image upload failed. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ url });
  } catch (error) {
    console.error("ImgBB fetch failed:", error);
    return NextResponse.json({ message: "Image upload failed. Please try again." }, { status: 502 });
  }
}