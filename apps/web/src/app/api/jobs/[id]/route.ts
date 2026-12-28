import { NextResponse } from "next/server";
import { downloadsEnabled } from "@omnikit/shared";
import { getJob } from "@/lib/jobs";
import { hasAccess, lockedResponse } from "@/lib/access";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!downloadsEnabled()) {
    return NextResponse.json({ error: "Jobs are disabled on this deployment" }, { status: 404 });
  }
  if (!hasAccess(request)) return lockedResponse();
  const { id } = await context.params;
  const job = await getJob(id);

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  return NextResponse.json({ job });
}
