import { NextResponse } from "next/server";
import { downloadsEnabled } from "@omnikit/shared";
import { listRecentJobs } from "@/lib/jobs";
import { hasAccess, lockedResponse } from "@/lib/access";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!downloadsEnabled()) {
    return NextResponse.json({ jobs: [], disabled: true });
  }
  if (!hasAccess(request)) return lockedResponse();
  const jobs = await listRecentJobs(50);
  return NextResponse.json({ jobs });
}
