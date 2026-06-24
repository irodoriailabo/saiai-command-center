import Link from "next/link";
import { getProjects } from "@/lib/projects";
import { isAuthed } from "@/lib/auth";
import { usingSupabase } from "@/lib/store";
import Gate from "./Gate";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (!isAuthed()) {
    return <Gate />;
  }
  const projects = await getProjects();

  return (
    <main>
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>彩AI 指示センター</h1>
      <p style={{ color: "#9aa0a6", marginTop: 0 }}>
        案件を選んで指示を投入してください。AI社員が各セッションでキューを読んで実行します。
      </p>
      <p style={{ fontSize: 12, color: "#6b7178" }}>
        ストア: {usingSupabase() ? "Supabase" : "ローカルファイル (.data/instructions.json)"}
      </p>

      <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
        {projects.map((p) => (
          <Link
            key={p.slug}
            href={`/p/${p.slug}`}
            style={{
              display: "block",
              padding: "16px 18px",
              borderRadius: 12,
              border: "1px solid #2a2e35",
              background: "#161a20",
              textDecoration: "none",
              color: "#e6e8eb",
            }}
          >
            <div style={{ fontWeight: 600, fontSize: 17 }}>{p.name}</div>
            {p.description && (
              <div style={{ color: "#9aa0a6", fontSize: 14, marginTop: 4 }}>
                {p.description}
              </div>
            )}
          </Link>
        ))}
      </div>
    </main>
  );
}
