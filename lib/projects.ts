import { promises as fs } from "fs";
import path from "path";
import type { Project } from "./types";

let cache: Project[] | null = null;

export async function getProjects(): Promise<Project[]> {
  if (cache) return cache;
  const file = path.join(process.cwd(), "data", "projects.json");
  const raw = await fs.readFile(file, "utf8");
  cache = JSON.parse(raw) as Project[];
  return cache;
}

export async function getProject(slug: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find((p) => p.slug === slug) ?? null;
}
