import { readingQueue } from "@/lib/projects";
import { ProjectDetail, projectMetadata } from "../project-detail";

export const metadata = projectMetadata(readingQueue);

export default function ReadingQueuePage() {
  return <ProjectDetail project={readingQueue} />;
}
