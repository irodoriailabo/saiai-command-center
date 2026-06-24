import { cookies } from "next/headers";

export const ACCESS_COOKIE = "saiai_access";

export function accessCode(): string | null {
  const code = process.env.ACCESS_CODE?.trim();
  return code ? code : null;
}

// ACCESS_CODE 未設定なら常に許可（dev 素通り）。
export function isAuthed(): boolean {
  const code = accessCode();
  if (!code) return true;
  const cookie = cookies().get(ACCESS_COOKIE)?.value;
  return cookie === code;
}
