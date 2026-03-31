import { auth } from "@clutch/auth";
import { db, eq, users } from "@clutch/db";
import { uploadImage } from "@clutch/cloudinary";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "mechanic") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File;
  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  // Validate file type
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image" }, { status: 400 });
  }

  // Validate size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "File must be under 5MB" }, { status: 400 });
  }

  // Convert to base64
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

  // Upload to Cloudinary
  const result = await uploadImage(base64, {
    folder: "clutch/avatars",
    transformation: { width: 400, height: 400, crop: "fill" },
  });

  // Update user avatarUrl in DB
  await db
    .update(users)
    .set({ avatarUrl: result.url, updatedAt: new Date() })
    .where(eq(users.id, session.user.id));

  return NextResponse.json({ url: result.url });
}
