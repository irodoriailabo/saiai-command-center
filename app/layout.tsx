import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "彩AI 指示センター",
  description: "案件への指示を投入し共有キューに溜める",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body
        style={{
          margin: 0,
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif",
          background: "#0f1115",
          color: "#e6e8eb",
          lineHeight: 1.6,
        }}
      >
        <div style={{ maxWidth: 820, margin: "0 auto", padding: "28px 20px 80px" }}>
          {children}
        </div>
      </body>
    </html>
  );
}
