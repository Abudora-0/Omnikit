import { NextResponse } from "next/server";
import { ACCESS_COOKIE, accessToken, isCorrectPassword } from "@/lib/access";

export const runtime = "nodejs";

const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;

// One counter for everyone: per-IP limits are easy to dodge with a forged header.
let failures = 0;
let windowStart = 0;

export async function POST(request: Request) {
  if (Date.now() - windowStart > WINDOW_MS) {
    failures = 0;
    windowStart = Date.now();
  }
  if (failures >= MAX_FAILURES) {
    return NextResponse.json({ error: "Too many wrong passwords. Try again in a few minutes." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!isCorrectPassword(password)) {
    failures += 1;
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ACCESS_COOKIE, accessToken(password), {
    httpOnly: true,
    sameSite: "lax",
    // A self-hosted box is often plain http, where a Secure cookie would never be sent back.
    secure: new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
