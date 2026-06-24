import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, accessCode } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const required = accessCode();
  // 未設定なら常にOK
  if (!required) {
    return NextResponse.json({ ok: true });
  }
  let payload: { code?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (payload.code?.trim() !== required) {
    return NextResponse.json({ error: "wrong code" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ACCESS_COOKIE, required, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
