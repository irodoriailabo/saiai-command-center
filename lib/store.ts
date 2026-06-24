import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Instruction } from "./types";

// ---- ストア選択 ----
// SUPABASE_URL と SUPABASE_SERVICE_ROLE_KEY が両方そろっていれば Supabase。
// そうでなければ dev 用にローカルファイル (.data/instructions.json) を使う。

const SUPABASE_URL = process.env.SUPABASE_URL?.trim();
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

export function usingSupabase(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

// ============ Supabase REST ============

function sbHeaders() {
  return {
    apikey: SUPABASE_KEY as string,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
  };
}

async function sbList(project: string): Promise<Instruction[]> {
  const url = `${SUPABASE_URL}/rest/v1/instructions?project=eq.${encodeURIComponent(
    project
  )}&order=created_at.desc`;
  const res = await fetch(url, { headers: sbHeaders(), cache: "no-store" });
  if (!res.ok) throw new Error(`Supabase list failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as Instruction[];
}

async function sbAdd(project: string, body: string): Promise<Instruction> {
  const url = `${SUPABASE_URL}/rest/v1/instructions`;
  const res = await fetch(url, {
    method: "POST",
    headers: { ...sbHeaders(), Prefer: "return=representation" },
    body: JSON.stringify({ project, body, status: "pending" }),
  });
  if (!res.ok) throw new Error(`Supabase add failed: ${res.status} ${await res.text()}`);
  const rows = (await res.json()) as Instruction[];
  return rows[0];
}

async function sbDone(id: string): Promise<void> {
  const url = `${SUPABASE_URL}/rest/v1/instructions?id=eq.${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: sbHeaders(),
    body: JSON.stringify({ status: "done", done_at: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`Supabase done failed: ${res.status} ${await res.text()}`);
}

// ============ ローカルファイル fallback ============

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "instructions.json");

async function fileReadAll(): Promise<Instruction[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as Instruction[];
  } catch {
    return [];
  }
}

async function fileWriteAll(items: Instruction[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
}

async function fileList(project: string): Promise<Instruction[]> {
  const all = await fileReadAll();
  return all
    .filter((i) => i.project === project)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}

async function fileAdd(project: string, body: string): Promise<Instruction> {
  const all = await fileReadAll();
  const item: Instruction = {
    id: randomUUID(),
    project,
    body,
    status: "pending",
    created_at: new Date().toISOString(),
    done_at: null,
  };
  all.push(item);
  await fileWriteAll(all);
  return item;
}

async function fileDone(id: string): Promise<void> {
  const all = await fileReadAll();
  const item = all.find((i) => i.id === id);
  if (item) {
    item.status = "done";
    item.done_at = new Date().toISOString();
    await fileWriteAll(all);
  }
}

// ============ 公開 API ============

export async function listInstructions(project: string): Promise<Instruction[]> {
  return usingSupabase() ? sbList(project) : fileList(project);
}

export async function addInstruction(project: string, body: string): Promise<Instruction> {
  return usingSupabase() ? sbAdd(project, body) : fileAdd(project, body);
}

export async function markDone(id: string): Promise<void> {
  return usingSupabase() ? sbDone(id) : fileDone(id);
}
