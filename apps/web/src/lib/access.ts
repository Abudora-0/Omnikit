import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

/** Optional password for the downloader endpoints. Unset means open, for local use. */
export const ACCESS_COOKIE = "omnikit_access";

export function accessToken(password: string): string {
  return createHmac("sha256", password).update("omnikit-access").digest("hex");
}

function sameString(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isCorrectPassword(input: string): boolean {
  const password = process.env.ACCESS_PASSWORD;
  if (!password) return false;
  return sameString(accessToken(input), accessToken(password));
}

export function hasAccess(request: Request): boolean {
  const password = process.env.ACCESS_PASSWORD;
  if (!password) return true;

  const cookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ACCESS_COOKIE}=`));

  return cookie !== undefined && sameString(cookie.slice(ACCESS_COOKIE.length + 1), accessToken(password));
}

export function lockedResponse() {
  return NextResponse.json({ error: "Enter the access password to use downloads.", locked: true }, { status: 401 });
}
