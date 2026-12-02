"use client";

import { getRightmostTextEdge, useFloatingCover } from "./floating-cover";

type Project = {
  title: string;
  description: string;
  tags: string[];
  icon: string;
  cover?: string;
};

function measureProjectCover(card: HTMLLIElement) {
  const text = card.querySelectorAll(".project-content > h3, .project-content > p, .project-content .tag");
  const width = Math.floor(card.getBoundingClientRect().right - getRightmostTextEdge(text) - 6);
  const minimumWidth = 224;
  return width >= minimumWidth
    ? { width: Math.min(256, width) }
    : { width: minimumWidth, compact: true };
}

export function ProjectItem({ project }: { project: Project }) {
  const { triggerProps, cover } = useFloatingCover(project.cover, "project-cover", measureProjectCover);

  return (
    <li className="project-item" tabIndex={project.cover ? 0 : undefined} {...triggerProps}>
      <span className="project-icon" aria-hidden="true">{project.icon}</span>
      <div className="project-content">
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <ul className="tags" aria-label="사용 기술">
          {project.tags.map((tag) => <li className="tag" key={tag}>{tag}</li>)}
        </ul>
      </div>
      {cover}
    </li>
  );
}
