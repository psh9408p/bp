import { promptNotebook } from "@/lib/projects";
import { ProjectDetail, projectMetadata } from "../project-detail";

export const metadata = projectMetadata(promptNotebook);

export default function PromptNotebookPage() {
  return <ProjectDetail project={promptNotebook} />;
}
