-- 彩AI株式会社 指示センター: instructions テーブル
-- Supabase の SQL Editor で実行してください。

create table if not exists instructions (
  id uuid default gen_random_uuid() primary key,
  project text not null,
  body text not null,
  status text default 'pending',
  created_at timestamptz default now(),
  done_at timestamptz
);

-- 案件＋作成日時で引きやすくするインデックス
create index if not exists instructions_project_created_idx
  on instructions (project, created_at desc);
