import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { getJob } from "@/lib/jobs";
import { getStoragePath } from "@/lib/storage";
import { hasAccess, lockedResponse } from "@/lib/access";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!hasAccess(request)) return lockedResponse();
  const { id } = await context.params;
  const job = await getJob(id);

  if (!job || job.status !== "completed" || !job.resultFilename) {
    return NextResponse.json({ error: "Result not available" }, { status: 404 });
  }

  const storagePath = getStoragePath();
  const filePath = path.resolve(storagePath, "results", `${id}-${job.resultFilename}`);

  try {
    const data = await fs.readFile(filePath);
    // Header values must be ASCII; filename* carries titles in other scripts.
    const asciiName = job.resultFilename.replace(/[^\x20-\x7e]|["\\]/g, "_");
    const fullName = encodeURIComponent(job.resultFilename);
    return new NextResponse(data, {
      headers: {
        "Content-Type": job.resultMimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${fullName}`,
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found or expired" }, { status: 404 });
  }
}
