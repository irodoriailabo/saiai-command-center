export type InstructionStatus = "pending" | "done";

export interface Instruction {
  id: string;
  project: string;
  body: string;
  status: InstructionStatus;
  created_at: string;
  done_at: string | null;
}

export interface Project {
  slug: string;
  name: string;
  description?: string;
}
