"use client";

import { useState } from "react";
import type { Instruction } from "@/lib/types";

export default function Board({
  project,
  initialItems,
}: {
  project: string;
  initialItems: Instruction[];
}) {
  const [items, setItems] = useState<Instruction[]>(initialItems);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function refresh() {
    const res = await fetch(`/api/instructions?project=${encodeURIComponent(project)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setItems(data.items as Instruction[]);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    setBusy(true);
    setErr("");
    const res = await fetch("/api/instructions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project, body: text }),
    });
    setBusy(false);
    if (res.ok) {
      setBody("");
      await refresh();
    } else {
      setErr("送信に失敗しました");
    }
  }

  async function done(id: string) {
    const res = await fetch(`/api/instructions/${id}/done`, { method: "POST" });
    if (res.ok) await refresh();
  }

  const pending = items.filter((i) => i.status !== "done");
  const finished = items.filter((i) => i.status === "done");

  return (
    <div style={{ marginTop: 20 }}>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="この案件への指示を入力…"
          rows={4}
          style={{
            padding: "12px",
            borderRadius: 10,
            border: "1px solid #2a2e35",
            background: "#161a20",
            color: "#e6e8eb",
            fontSize: 15,
            resize: "vertical",
            fontFamily: "inherit",
          }}
        />
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="submit"
            disabled={busy}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              border: "none",
              background: "#4c8bf5",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            指示を入れる
          </button>
        </div>
      </form>
      {err && <p style={{ color: "#ff6b6b" }}>{err}</p>}

      <Section title={`未処理 (${pending.length})`}>
        {pending.length === 0 && <Empty>未処理の指示はありません</Empty>}
        {pending.map((i) => (
          <Card key={i.id} item={i}>
            <button
              onClick={() => done(i.id)}
              style={{
                padding: "6px 14px",
                borderRadius: 6,
                border: "1px solid #2f7a3f",
                background: "#1b2a1f",
                color: "#7fdd9a",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              完了にする
            </button>
          </Card>
        ))}
      </Section>

      <Section title={`完了 (${finished.length})`}>
        {finished.length === 0 && <Empty>完了済みはありません</Empty>}
        {finished.map((i) => (
          <Card key={i.id} item={i} dim />
        ))}
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 28 }}>
      <h2 style={{ fontSize: 15, color: "#9aa0a6", margin: "0 0 10px" }}>{title}</h2>
      <div style={{ display: "grid", gap: 10 }}>{children}</div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p style={{ color: "#6b7178", fontSize: 14, margin: 0 }}>{children}</p>;
}

function Card({
  item,
  dim,
  children,
}: {
  item: Instruction;
  dim?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div
      style={{
        padding: "12px 14px",
        borderRadius: 10,
        border: "1px solid #2a2e35",
        background: dim ? "#13161b" : "#161a20",
        opacity: dim ? 0.7 : 1,
      }}
    >
      <div style={{ whiteSpace: "pre-wrap", fontSize: 15 }}>{item.body}</div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 10,
        }}
      >
        <span style={{ fontSize: 12, color: "#6b7178" }}>
          {new Date(item.created_at).toLocaleString("ja-JP")}
        </span>
        {children}
      </div>
    </div>
  );
}
