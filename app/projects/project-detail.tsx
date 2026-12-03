import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/projects";

export function projectMetadata(project: Project): Metadata {
  return {
    title: project.title,
    description: project.description,
    robots: { index: false },
  };
}

export function ProjectDetail({ project }: { project: Project }) {
  return (
    <main id="main-content" className="shell article-page" tabIndex={-1}>
      <article>
        <Link href="/#projects" className="back-link text-link" data-entrance><span aria-hidden="true">←</span> 프로젝트 목록</Link>
        <header className="article-header">
          <span className="tag" data-entrance>포트폴리오 예시</span>
          <h1 data-entrance>{project.title}</h1>
          <p className="article-description" data-entrance>{project.description}</p>
        </header>
        <div className="article-body">
          <p>{project.overview}</p>
          <h2>화면 예시</h2>
          <Image className="project-screenshot" src={project.cover} width={512} height={320} alt={project.coverAlt} />
        </div>
      </article>
    </main>
  );
}
