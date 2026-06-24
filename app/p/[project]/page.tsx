import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject } from "@/lib/projects";
import { listInstructions } from "@/lib/store";
import { isAuthed } from "@/lib/auth";
import Gate from "../../Gate";
import Board from "./Board";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
}: {
  params: { project: string };
}) {
  if (!isAuthed()) {
    return <Gate />;
  }
  const project = await getProject(params.project);
  if (!project) {
    notFound();
  }
  const items = await listInstructions(project.slug);

  return (
    <main>
      <Link href="/" style={{ color: "#4c8bf5", textDecoration: "none", fontSize: 14 }}>
        ← 案件一覧
      </Link>
      <h1 style={{ fontSize: 22, marginBottom: 2, marginTop: 12 }}>{project.name}</h1>
      {project.description && (
        <p style={{ color: "#9aa0a6", marginTop: 0 }}>{project.description}</p>
      )}
      <Board project={project.slug} initialItems={items} />
    </main>
  );
}
