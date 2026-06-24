"use client";

import { useState } from "react";

export default function Gate() {
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch("/api/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    setBusy(false);
    if (res.ok) {
      window.location.reload();
    } else {
      setErr("パスコードが違います");
    }
  }

  return (
    <main>
      <h1 style={{ fontSize: 22 }}>彩AI 指示センター</h1>
      <p style={{ color: "#9aa0a6" }}>アクセスにはパスコードが必要です。</p>
      <form onSubmit={submit} style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <input
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="パスコード"
          style={{
            flex: 1,
            padding: "10px 12px",
            borderRadius: 8,
            border: "1px solid #2a2e35",
            background: "#161a20",
            color: "#e6e8eb",
            fontSize: 15,
          }}
        />
        <button
          type="submit"
          disabled={busy}
          style={{
            padding: "10px 18px",
            borderRadius: 8,
            border: "none",
            background: "#4c8bf5",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          入る
        </button>
      </form>
      {err && <p style={{ color: "#ff6b6b", marginTop: 10 }}>{err}</p>}
    </main>
  );
}
